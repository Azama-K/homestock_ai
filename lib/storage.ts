"use client";

import {
  applyAddPurchaseHistory,
  applyDeleteItem,
  applyDeletePurchaseHistory,
  applyUpdatePurchaseHistory,
  applyUpsertItem,
  createEmptyData,
  normalizeAppData
} from "@/lib/appData";
import type { StorageRepository } from "@/lib/storageRepository";
import type { AppData } from "@/lib/types";

// localStorage版。Supabaseの環境変数が無いとき(ローカル開発など)に使う。
export const LOCAL_STORAGE_KEY = "homestock-ai:data:v1";
// クラウドへ移行済みの端末内データを退避するキー(移行の案内を二度出さないため)
export const LOCAL_MIGRATED_BACKUP_KEY = "homestock-ai:data:v1:migrated-backup";

export function readLocalAppData(): AppData {
  if (typeof window === "undefined") return createEmptyData();
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) return createEmptyData();
  try {
    return normalizeAppData(JSON.parse(raw));
  } catch {
    // 壊れたデータは上書きせず残し、画面は空の状態で表示する
    return createEmptyData();
  }
}

function writeLocalAppData(data: AppData): void {
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

function update(mutate: (data: AppData) => AppData): Promise<void> {
  writeLocalAppData(mutate(readLocalAppData()));
  return Promise.resolve();
}

export const localStorageRepository: StorageRepository = {
  backend: "localStorage",
  loadAppData: () => Promise.resolve(readLocalAppData()),
  saveItem: (item, options) =>
    update((data) => {
      const withItem = applyUpsertItem(data, item);
      return options?.initialHistory ? applyAddPurchaseHistory(withItem, options.initialHistory) : withItem;
    }),
  deleteItem: (itemId) => update((data) => applyDeleteItem(data, itemId)),
  addPurchaseHistory: (history) => update((data) => applyAddPurchaseHistory(data, history)),
  updatePurchaseHistory: (history) => update((data) => applyUpdatePurchaseHistory(data, history)),
  deletePurchaseHistory: (historyId) => update((data) => applyDeletePurchaseHistory(data, historyId))
};

// 端末内に、まだクラウドへ移していないデータがあれば返す
export function readPendingLocalData(): AppData | null {
  const data = readLocalAppData();
  return data.items.length > 0 ? data : null;
}

export function markLocalDataMigrated(): void {
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (raw) window.localStorage.setItem(LOCAL_MIGRATED_BACKUP_KEY, raw);
  window.localStorage.removeItem(LOCAL_STORAGE_KEY);
}

// アカウントへ移行済みの旧データの控えを消す(移行後のデータはクラウドにある)
export function clearMigratedLocalBackup(): void {
  window.localStorage.removeItem(LOCAL_MIGRATED_BACKUP_KEY);
}

// Supabase版で、最後に読み込めたデータを端末に控えておく(オフライン時の閲覧用)
function snapshotKey(userId: string): string {
  return `homestock-ai:cloud-snapshot:${userId}`;
}

export function saveCloudSnapshot(userId: string, data: AppData): void {
  try {
    window.localStorage.setItem(snapshotKey(userId), JSON.stringify(data));
  } catch {
    // 容量超過などは無視(閲覧用の控えなので失敗しても動作に影響しない)
  }
}

export function readCloudSnapshot(userId: string): AppData | null {
  const raw = window.localStorage.getItem(snapshotKey(userId));
  if (!raw) return null;
  try {
    return normalizeAppData(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearCloudSnapshots(): void {
  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith("homestock-ai:cloud-snapshot:")) window.localStorage.removeItem(key);
  }
}
