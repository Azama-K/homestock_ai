import type { AppData, Item, PurchaseHistory } from "@/lib/types";

export type StorageRepository = {
  loadAppData(): Promise<AppData>;
  saveAppData(data: AppData): Promise<void>;
  resetToSampleData(): Promise<AppData>;
  upsertItem(item: Item): Promise<AppData>;
  deleteItem(itemId: string): Promise<AppData>;
  addPurchaseHistory(history: PurchaseHistory): Promise<AppData>;
  updatePurchaseHistory(history: PurchaseHistory): Promise<AppData>;
  deletePurchaseHistory(historyId: string): Promise<AppData>;
};

export type StorageBackend = "localStorage" | "supabase";
