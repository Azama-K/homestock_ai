import { describe, expect, it } from "vitest";
import {
  applyAddPurchaseHistory,
  applyDeleteItem,
  applyDeletePurchaseHistory,
  applyUpdatePurchaseHistory,
  applyUpsertItem,
  createId,
  isUuid,
  normalizeAppData,
  remapIdsForImport
} from "@/lib/appData";
import { itemFromRow, itemToRow, purchaseHistoryFromRow, purchaseHistoryToRow } from "@/lib/supabaseStorage";
import type { AppData, Item, PurchaseHistory } from "@/lib/types";

const item: Item = {
  id: "item-old-1",
  name: "洗剤",
  category: "洗濯",
  unit: "個",
  usualPrice: 500,
  purchasePlace: "ドラッグストア",
  memo: "",
  currentStock: null,
  useStockManagement: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z"
};

const history: PurchaseHistory = {
  id: "history-old-1",
  itemId: "item-old-1",
  purchaseDate: "2026-01-10",
  quantity: 2,
  unitPrice: 500,
  totalPrice: 1000,
  purchasePlace: "ドラッグストア",
  memo: "",
  createdAt: "2026-01-10T00:00:00.000Z"
};

const data: AppData = { items: [item], purchaseHistories: [history] };

describe("createId", () => {
  it("Supabaseのuuidカラムに入るUUID v4を返す", () => {
    const id = createId();
    expect(isUuid(id)).toBe(true);
    expect(id[14]).toBe("4");
    expect(createId()).not.toBe(id);
  });
});

describe("normalizeAppData", () => {
  it("配列でない値は空配列にする", () => {
    expect(normalizeAppData({ items: "x" })).toEqual({ items: [], purchaseHistories: [] });
    expect(normalizeAppData(null)).toEqual({ items: [], purchaseHistories: [] });
  });
});

describe("AppDataの更新", () => {
  it("商品の追加と更新", () => {
    const added = applyUpsertItem({ items: [], purchaseHistories: [] }, item);
    expect(added.items).toHaveLength(1);
    const updated = applyUpsertItem(added, { ...item, name: "洗濯洗剤" });
    expect(updated.items).toHaveLength(1);
    expect(updated.items[0].name).toBe("洗濯洗剤");
  });

  it("商品を削除すると購入履歴も消える", () => {
    expect(applyDeleteItem(data, item.id)).toEqual({ items: [], purchaseHistories: [] });
  });

  it("購入履歴の追加・更新・削除", () => {
    const second = { ...history, id: "history-2", quantity: 1 };
    const added = applyAddPurchaseHistory(data, second);
    expect(added.purchaseHistories.map((current) => current.id)).toEqual(["history-2", "history-old-1"]);
    const updated = applyUpdatePurchaseHistory(added, { ...second, quantity: 3 });
    expect(updated.purchaseHistories[0].quantity).toBe(3);
    expect(applyDeletePurchaseHistory(updated, "history-2").purchaseHistories).toEqual([history]);
  });
});

describe("remapIdsForImport", () => {
  it("IDをUUIDに振り直し、購入履歴の参照も付け替える", () => {
    const orphan = { ...history, id: "history-orphan", itemId: "deleted-item" };
    const result = remapIdsForImport({ items: [item], purchaseHistories: [history, orphan] });
    expect(result.items).toHaveLength(1);
    expect(isUuid(result.items[0].id)).toBe(true);
    expect(result.purchaseHistories).toHaveLength(1);
    expect(isUuid(result.purchaseHistories[0].id)).toBe(true);
    expect(result.purchaseHistories[0].itemId).toBe(result.items[0].id);
    expect(result.items[0].name).toBe(item.name);
  });
});

describe("Supabaseの行との変換", () => {
  it("商品: アプリ形式 → 行 → アプリ形式で値が保たれる", () => {
    const row = itemToRow({ ...item, currentStock: 3 }, "household-1");
    expect(row).toMatchObject({ household_id: "household-1", usual_price: 500, current_stock: 3 });
    expect(row).not.toHaveProperty("created_at");
    const back = itemFromRow({ ...row, usual_price: "500.00", current_stock: "3.00", created_at: item.createdAt, updated_at: item.updatedAt });
    expect(back).toEqual({ ...item, currentStock: 3 });
  });

  it("商品: 在庫未設定はnullのまま", () => {
    const row = itemToRow(item, "household-1");
    expect(itemFromRow({ ...row, created_at: item.createdAt, updated_at: item.updatedAt }).currentStock).toBeNull();
  });

  it("購入履歴: numericが文字列で返っても数値に戻す", () => {
    const row = purchaseHistoryToRow(history, "household-1");
    expect(row).toMatchObject({ item_id: history.itemId, purchase_date: "2026-01-10" });
    const back = purchaseHistoryFromRow({ ...row, quantity: "2.00", unit_price: "500.00", total_price: "1000.00", created_at: history.createdAt });
    expect(back).toEqual(history);
  });
});
