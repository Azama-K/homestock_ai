"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { AuthScreen, PasswordUpdateScreen } from "@/components/AuthScreen";
import {
  applyAddPurchaseHistory,
  applyDeleteItem,
  applyDeletePurchaseHistory,
  applyUpdatePurchaseHistory,
  applyUpsertItem,
  createEmptyData,
  remapIdsForImport
} from "@/lib/appData";
import {
  clearCloudSnapshots,
  clearMigratedLocalBackup,
  localStorageRepository,
  markLocalDataMigrated,
  readCloudSnapshot,
  readPendingLocalData,
  saveCloudSnapshot
} from "@/lib/storage";
import type { StorageRepository } from "@/lib/storageRepository";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { createSupabaseRepository, ensureHousehold, importAppData } from "@/lib/supabaseStorage";
import type { AppData, Item, PurchaseHistory } from "@/lib/types";

type AuthStatus = "checking" | "signedOut" | "passwordRecovery" | "signedIn";

export type AppDataActions = {
  saveItem(item: Item, options?: { isNew?: boolean; initialHistory?: PurchaseHistory }): Promise<boolean>;
  deleteItem(itemId: string): Promise<boolean>;
  addPurchaseHistory(history: PurchaseHistory): Promise<boolean>;
  updatePurchaseHistory(history: PurchaseHistory): Promise<boolean>;
  deletePurchaseHistory(historyId: string): Promise<boolean>;
};

type AppDataContextValue = {
  data: AppData;
  isReady: boolean;
  actions: AppDataActions;
  backend: StorageRepository["backend"];
  userEmail: string | null;
  isSignedIn: boolean;
  signOut(): Promise<void>;
  // 以下はAppContentGate用
  gate: {
    authStatus: AuthStatus;
    isReadOnly: boolean;
    loadError: string;
    pendingLocalData: AppData | null;
    isMigrating: boolean;
    migrateLocalData(): Promise<void>;
    dismissMigration(): void;
    finishPasswordRecovery(): void;
  };
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function useAppDataContext(): AppDataContextValue {
  const value = useContext(AppDataContext);
  if (!value) throw new Error("AppDataProviderの内側で使ってください。");
  return value;
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>(isSupabaseConfigured ? "checking" : "signedIn");
  const [session, setSession] = useState<Session | null>(null);
  const [repository, setRepository] = useState<StorageRepository | null>(
    isSupabaseConfigured ? null : localStorageRepository
  );
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [data, setData] = useState<AppData>(createEmptyData);
  const [isReady, setIsReady] = useState(false);
  // オフラインなどで最新を読めず、端末に控えたデータを表示している状態。保存は受け付けない。
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [pendingLocalData, setPendingLocalData] = useState<AppData | null>(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const userId = session?.user.id ?? null;
  const loadingRef = useRef(false);
  // 今ログインしているユーザー。ログアウト後に、通信中だった読み込みが控えデータを書き戻さないように使う
  const activeUserIdRef = useRef<string | null>(null);

  const writeSnapshot = useCallback((ownerId: string, snapshot: AppData) => {
    if (activeUserIdRef.current === ownerId) saveCloudSnapshot(ownerId, snapshot);
  }, []);

  // ---- 認証(Supabase利用時のみ) ----
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = getSupabase();

    supabase.auth.getSession().then(({ data: result }) => {
      activeUserIdRef.current = result.session?.user.id ?? null;
      setSession(result.session);
      setAuthStatus((current) => (current === "passwordRecovery" ? current : result.session ? "signedIn" : "signedOut"));
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      activeUserIdRef.current = nextSession?.user.id ?? null;
      if (event === "SIGNED_OUT") {
        // 別タブでのログアウトやセッション切れでも、端末内の控えを残さない
        clearCloudSnapshots();
        clearMigratedLocalBackup();
      }
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") {
        setAuthStatus("passwordRecovery");
        return;
      }
      setAuthStatus((current) => {
        if (current === "passwordRecovery" && event !== "SIGNED_OUT") return current;
        return nextSession ? "signedIn" : "signedOut";
      });
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // ---- データ読み込み ----
  const load = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    try {
      if (!isSupabaseConfigured) {
        setData(await localStorageRepository.loadAppData());
        setIsReady(true);
        return;
      }
      if (!userId) return;

      const supabase = getSupabase();
      try {
        // 端末がオフラインと分かっていれば、通信の再試行を待たずに控えのデータを出す
        if (!navigator.onLine) throw new Error("オフラインです");
        const currentHouseholdId = householdId ?? (await ensureHousehold(supabase));
        const repo = createSupabaseRepository(supabase, currentHouseholdId);
        const loaded = await repo.loadAppData();
        // 読み込み中にログアウトした場合は結果を捨てる
        if (activeUserIdRef.current !== userId) return;
        setHouseholdId(currentHouseholdId);
        setRepository(repo);
        setData(loaded);
        setIsReadOnly(false);
        setLoadError("");
        writeSnapshot(userId, loaded);
        setPendingLocalData(readPendingLocalData());
      } catch (error) {
        if (activeUserIdRef.current !== userId) return;
        const snapshot = readCloudSnapshot(userId);
        if (snapshot) {
          setData(snapshot);
          setIsReadOnly(true);
          setLoadError("");
        } else {
          setLoadError(error instanceof Error ? error.message : String(error));
        }
      }
      setIsReady(true);
    } finally {
      loadingRef.current = false;
    }
  }, [householdId, userId, writeSnapshot]);

  useEffect(() => {
    if (authStatus !== "signedIn") return;
    const timerId = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timerId);
  }, [authStatus, load]);

  // 別の端末で更新された内容を取り込むため、画面に戻ったときと通信が戻ったときに読み直す
  useEffect(() => {
    if (!isSupabaseConfigured || authStatus !== "signedIn") return;
    const reload = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", reload);
    window.addEventListener("online", reload);
    return () => {
      document.removeEventListener("visibilitychange", reload);
      window.removeEventListener("online", reload);
    };
  }, [authStatus, load]);

  // ---- 保存操作 ----
  const run = useCallback(
    async (operation: (repo: StorageRepository) => Promise<void>, apply: (current: AppData) => AppData) => {
      if (!repository || isReadOnly) {
        window.alert("オフラインのため保存できません。通信できる場所でもう一度お試しください。");
        return false;
      }
      try {
        await operation(repository);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        window.alert(`保存に失敗しました。\n${message}`);
        return false;
      }
      setData((current) => {
        const next = apply(current);
        if (repository.backend === "supabase" && userId) writeSnapshot(userId, next);
        return next;
      });
      return true;
    },
    [isReadOnly, repository, userId, writeSnapshot]
  );

  const actions = useMemo<AppDataActions>(
    () => ({
      saveItem: (item, options) =>
        run(
          (repo) => repo.saveItem(item, options),
          (current) => {
            const withItem = applyUpsertItem(current, item);
            return options?.initialHistory ? applyAddPurchaseHistory(withItem, options.initialHistory) : withItem;
          }
        ),
      deleteItem: (itemId) => run((repo) => repo.deleteItem(itemId), (current) => applyDeleteItem(current, itemId)),
      addPurchaseHistory: (history) =>
        run((repo) => repo.addPurchaseHistory(history), (current) => applyAddPurchaseHistory(current, history)),
      updatePurchaseHistory: (history) =>
        run((repo) => repo.updatePurchaseHistory(history), (current) => applyUpdatePurchaseHistory(current, history)),
      deletePurchaseHistory: (historyId) =>
        run((repo) => repo.deletePurchaseHistory(historyId), (current) => applyDeletePurchaseHistory(current, historyId))
    }),
    [run]
  );

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    activeUserIdRef.current = null;
    // scope: "local" はこの端末のログイン情報を先に消すため、オフラインでも確実にログアウトできる
    await getSupabase().auth.signOut({ scope: "local" });
    // 共有端末で次の人に見えないよう、端末内の控えデータも消す
    clearCloudSnapshots();
    clearMigratedLocalBackup();
    setRepository(null);
    setHouseholdId(null);
    setData(createEmptyData());
    setIsReady(false);
    setIsReadOnly(false);
    setPendingLocalData(null);
  }, []);

  // ---- 端末内データのクラウド移行 ----
  const migrateLocalData = useCallback(async () => {
    if (!pendingLocalData || !householdId || !userId) return;
    setIsMigrating(true);
    try {
      await importAppData(getSupabase(), householdId, remapIdsForImport(pendingLocalData));
      markLocalDataMigrated();
      setPendingLocalData(null);
      await load();
    } catch (error) {
      window.alert(`移行に失敗しました。\n${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsMigrating(false);
    }
  }, [householdId, load, pendingLocalData, userId]);

  const value = useMemo<AppDataContextValue>(
    () => ({
      data,
      isReady,
      actions,
      backend: repository?.backend ?? (isSupabaseConfigured ? "supabase" : "localStorage"),
      userEmail: session?.user.email ?? null,
      isSignedIn: authStatus === "signedIn",
      signOut,
      gate: {
        authStatus,
        isReadOnly,
        loadError,
        pendingLocalData,
        isMigrating,
        migrateLocalData,
        dismissMigration: () => setPendingLocalData(null),
        finishPasswordRecovery: () => setAuthStatus(session ? "signedIn" : "signedOut")
      }
    }),
    [actions, authStatus, data, isMigrating, isReadOnly, isReady, loadError, migrateLocalData, pendingLocalData, repository, session, signOut]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

// メイン領域用。ログイン前はログイン画面を、ログイン後はお知らせ+各画面を表示する。
export function AppContentGate({ children }: { children: React.ReactNode }) {
  const { gate } = useAppDataContext();
  const { authStatus, isReadOnly, loadError, pendingLocalData, isMigrating } = gate;

  if (authStatus === "checking") {
    return <Notice>読み込み中です</Notice>;
  }
  if (authStatus === "passwordRecovery") {
    return <PasswordUpdateScreen onDone={gate.finishPasswordRecovery} />;
  }
  if (authStatus === "signedOut") {
    return <AuthScreen />;
  }

  return (
    <>
      {isReadOnly ? (
        <Banner tone="warning">
          オフラインのため、最後に読み込んだ内容を表示しています。通信が戻るまで変更は保存できません。
        </Banner>
      ) : null}
      {loadError ? (
        <Banner tone="error">
          データを読み込めませんでした。通信状態を確認して、再読み込みしてください。
          <span className="mt-1 block text-xs opacity-70">{loadError}</span>
        </Banner>
      ) : null}
      {pendingLocalData && !isReadOnly ? (
        <Banner tone="info">
          この端末に、クラウド保存より前に登録した商品が{pendingLocalData.items.length}件あります。アカウントに移しますか？
          <span className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void gate.migrateLocalData()}
              disabled={isMigrating}
              className="focus-ring rounded-md bg-leaf px-4 py-2 text-sm font-bold text-white hover:bg-leaf/90 disabled:opacity-60"
            >
              {isMigrating ? "移行中..." : "アカウントに移す"}
            </button>
            <button
              type="button"
              onClick={gate.dismissMigration}
              className="focus-ring rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-bold text-ink/70 hover:bg-zinc-50"
            >
              今はしない
            </button>
          </span>
        </Banner>
      ) : null}
      {children}
    </>
  );
}

// ログイン中だけ表示する(下部メニューなど)
export function SignedInOnly({ children }: { children: React.ReactNode }) {
  return useAppDataContext().isSignedIn ? <>{children}</> : null;
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-black/10 bg-white p-6 text-center text-sm font-medium text-ink/60">{children}</div>
  );
}

function Banner({ tone, children }: { tone: "info" | "warning" | "error"; children: React.ReactNode }) {
  const toneClass =
    tone === "error"
      ? "border-coral/30 bg-red-50 text-coral"
      : tone === "warning"
        ? "border-amberline/30 bg-amber-50 text-ink"
        : "border-leaf/20 bg-mint text-ink";
  return <div className={`mb-5 rounded-md border px-4 py-3 text-sm font-medium leading-6 ${toneClass}`}>{children}</div>;
}
