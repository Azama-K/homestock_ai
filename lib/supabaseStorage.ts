"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { StorageRepository } from "@/lib/storageRepository";
import type { AppData, Item, PurchaseHistory } from "@/lib/types";

type ItemRow = {
  id: string;
  household_id: string;
  name: string;
  category: string;
  unit: string;
  usual_price: number | string;
  purchase_place: string;
  memo: string;
  current_stock: number | string | null;
  use_stock_management: boolean;
  created_at: string;
  updated_at: string;
};

type PurchaseHistoryRow = {
  id: string;
  item_id: string;
  household_id: string;
  purchase_date: string;
  quantity: number | string;
  unit_price: number | string;
  total_price: number | string;
  purchase_place: string;
  memo: string;
  created_at: string;
};

export function itemFromRow(row: ItemRow): Item {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    unit: row.unit,
    usualPrice: Number(row.usual_price),
    purchasePlace: row.purchase_place,
    memo: row.memo,
    currentStock: row.current_stock === null ? null : Number(row.current_stock),
    useStockManagement: row.use_stock_management,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// created_at / updated_at はDB側(default・トリガー)で付けるので送らない
export function itemToRow(item: Item, householdId: string) {
  return {
    id: item.id,
    household_id: householdId,
    name: item.name,
    category: item.category,
    unit: item.unit,
    usual_price: item.usualPrice,
    purchase_place: item.purchasePlace,
    memo: item.memo,
    current_stock: item.currentStock,
    use_stock_management: item.useStockManagement
  };
}

export function purchaseHistoryFromRow(row: PurchaseHistoryRow): PurchaseHistory {
  return {
    id: row.id,
    itemId: row.item_id,
    purchaseDate: row.purchase_date,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    totalPrice: Number(row.total_price),
    purchasePlace: row.purchase_place,
    memo: row.memo,
    createdAt: row.created_at
  };
}

export function purchaseHistoryToRow(history: PurchaseHistory, householdId: string) {
  return {
    id: history.id,
    item_id: history.itemId,
    household_id: householdId,
    purchase_date: history.purchaseDate,
    quantity: history.quantity,
    unit_price: history.unitPrice,
    total_price: history.totalPrice,
    purchase_place: history.purchasePlace,
    memo: history.memo
  };
}

function check(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

// ログインユーザーの世帯を取得(無ければプロフィール・世帯・メンバー登録をまとめて作成)
export async function ensureHousehold(supabase: SupabaseClient): Promise<string> {
  const { data, error } = await supabase.rpc("ensure_household");
  check(error);
  if (typeof data !== "string") throw new Error("世帯情報を取得できませんでした。");
  return data;
}

export function createSupabaseRepository(supabase: SupabaseClient, householdId: string): StorageRepository {
  return {
    backend: "supabase",

    async loadAppData(): Promise<AppData> {
      const [itemsResult, historiesResult] = await Promise.all([
        supabase.from("items").select("*").eq("household_id", householdId).order("created_at", { ascending: false }),
        supabase
          .from("purchase_histories")
          .select("*")
          .eq("household_id", householdId)
          .order("purchase_date", { ascending: false })
      ]);
      check(itemsResult.error);
      check(historiesResult.error);
      return {
        items: (itemsResult.data as ItemRow[]).map(itemFromRow),
        purchaseHistories: (historiesResult.data as PurchaseHistoryRow[]).map(purchaseHistoryFromRow)
      };
    },

    async saveItem(item, options) {
      if (options?.isNew) {
        check((await supabase.from("items").insert(itemToRow(item, householdId))).error);
        if (options.initialHistory) {
          const { error } = await supabase
            .from("purchase_histories")
            .insert(purchaseHistoryToRow(options.initialHistory, householdId));
          if (error) {
            // 履歴だけ失敗した場合は、中途半端な商品を残さない
            await supabase.from("items").delete().eq("id", item.id);
            throw new Error(error.message);
          }
        }
        return;
      }
      const { id, household_id, ...changes } = itemToRow(item, householdId);
      void household_id;
      check((await supabase.from("items").update(changes).eq("id", id)).error);
    },

    async deleteItem(itemId) {
      // 購入履歴はON DELETE CASCADEで一緒に消える
      check((await supabase.from("items").delete().eq("id", itemId)).error);
    },

    async addPurchaseHistory(history) {
      check((await supabase.from("purchase_histories").insert(purchaseHistoryToRow(history, householdId))).error);
    },

    async updatePurchaseHistory(history) {
      const { id, item_id, household_id, ...changes } = purchaseHistoryToRow(history, householdId);
      void item_id;
      void household_id;
      check((await supabase.from("purchase_histories").update(changes).eq("id", id)).error);
    },

    async deletePurchaseHistory(historyId) {
      check((await supabase.from("purchase_histories").delete().eq("id", historyId)).error);
    }
  };
}

// 端末内データ(ID振り直し済み)をまとめてクラウドへ登録する
export async function importAppData(supabase: SupabaseClient, householdId: string, data: AppData): Promise<void> {
  if (data.items.length === 0) return;
  check((await supabase.from("items").insert(data.items.map((item) => itemToRow(item, householdId)))).error);
  if (data.purchaseHistories.length === 0) return;
  const { error } = await supabase
    .from("purchase_histories")
    .insert(data.purchaseHistories.map((history) => purchaseHistoryToRow(history, householdId)));
  if (error) {
    await supabase.from("items").delete().in("id", data.items.map((item) => item.id));
    throw new Error(error.message);
  }
}
