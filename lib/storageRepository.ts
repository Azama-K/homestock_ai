import type { AppData, Item, PurchaseHistory } from "@/lib/types";

// 保存先(localStorage / Supabase)の差し替え口。
// 各操作は保存に成功したら解決し、失敗したら例外を投げる。画面側のデータ更新はlib/appData.tsの関数で行う。
export type StorageRepository = {
  backend: StorageBackend;
  loadAppData(): Promise<AppData>;
  saveItem(item: Item, options?: { isNew?: boolean; initialHistory?: PurchaseHistory }): Promise<void>;
  deleteItem(itemId: string): Promise<void>;
  addPurchaseHistory(history: PurchaseHistory): Promise<void>;
  updatePurchaseHistory(history: PurchaseHistory): Promise<void>;
  deletePurchaseHistory(historyId: string): Promise<void>;
};

export type StorageBackend = "localStorage" | "supabase";
