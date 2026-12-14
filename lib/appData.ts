import {
  calculateEstimatedMonthlyUsage,
  calculateNextPurchaseDate,
  determineItemStatus,
  getLastPurchase
} from "@/lib/calculations";
import type { AppData, Item, ItemWithMetrics, PurchaseHistory } from "@/lib/types";

// 保存先に依存しない、AppDataを更新する純粋関数群。
// localStorage版・Supabase版どちらも、保存に成功したらこれで画面用データを更新する。

export function createEmptyData(): AppData {
  return { items: [], purchaseHistories: [] };
}

// Supabaseのuuidカラムにそのまま入るUUID v4を返す。
// randomUUIDはhttpsかlocalhostでしか使えないため、LAN内http接続用にgetRandomValuesで代替する。
export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function normalizeAppData(value: unknown): AppData {
  const parsed = (value ?? {}) as Partial<AppData>;
  return {
    items: Array.isArray(parsed.items) ? parsed.items : [],
    purchaseHistories: Array.isArray(parsed.purchaseHistories) ? parsed.purchaseHistories : []
  };
}

export function applyUpsertItem(data: AppData, item: Item): AppData {
  const exists = data.items.some((current) => current.id === item.id);
  const items = exists
    ? data.items.map((current) => (current.id === item.id ? item : current))
    : [item, ...data.items];
  return { ...data, items };
}

export function applyDeleteItem(data: AppData, itemId: string): AppData {
  return {
    items: data.items.filter((item) => item.id !== itemId),
    purchaseHistories: data.purchaseHistories.filter((history) => history.itemId !== itemId)
  };
}

export function applyAddPurchaseHistory(data: AppData, history: PurchaseHistory): AppData {
  return { ...data, purchaseHistories: [history, ...data.purchaseHistories] };
}

export function applyUpdatePurchaseHistory(data: AppData, history: PurchaseHistory): AppData {
  return {
    ...data,
    purchaseHistories: data.purchaseHistories.map((current) => (current.id === history.id ? history : current))
  };
}

export function applyDeletePurchaseHistory(data: AppData, historyId: string): AppData {
  return {
    ...data,
    purchaseHistories: data.purchaseHistories.filter((history) => history.id !== historyId)
  };
}

// 端末内データをクラウドへ移すとき用。IDをUUIDに振り直し、購入履歴の参照も付け替える。
// 商品が存在しない購入履歴は捨てる。
export function remapIdsForImport(data: AppData, newId: () => string = createId): AppData {
  const itemIdMap = new Map<string, string>();
  const items = data.items.map((item) => {
    const id = newId();
    itemIdMap.set(item.id, id);
    return { ...item, id };
  });
  const purchaseHistories = data.purchaseHistories.flatMap((history) => {
    const itemId = itemIdMap.get(history.itemId);
    return itemId ? [{ ...history, id: newId(), itemId }] : [];
  });
  return { items, purchaseHistories };
}

export function enrichItems(items: Item[], purchaseHistories: PurchaseHistory[]): ItemWithMetrics[] {
  return items.map((item) => {
    const histories = purchaseHistories.filter((history) => history.itemId === item.id);
    const estimatedMonthlyUsage = calculateEstimatedMonthlyUsage(histories);
    const nextPurchaseDate = calculateNextPurchaseDate(histories, estimatedMonthlyUsage);
    return {
      ...item,
      histories,
      lastPurchase: getLastPurchase(histories),
      estimatedMonthlyUsage,
      nextPurchaseDate,
      status: determineItemStatus(item, nextPurchaseDate)
    };
  });
}
