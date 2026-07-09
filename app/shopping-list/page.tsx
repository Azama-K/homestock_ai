"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { LoadingState, useAppData } from "@/components/useAppData";
import { formatDateLabel } from "@/lib/calculations";

export default function ShoppingListPage() {
  const { itemsWithMetrics, isReady } = useAppData();
  const shoppingItems = itemsWithMetrics.filter((item) => item.status === "購入推奨" || item.status === "そろそろ");

  return (
    <div>
      <PageHeader title="買い物リスト" description="購入推奨の商品を、買い物中に見やすい形でまとめています。" />
      {!isReady ? (
        <LoadingState />
      ) : shoppingItems.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {shoppingItems.map((item) => (
            <Link key={item.id} href={`/items/${item.id}`} className="focus-ring rounded-md border border-black/10 bg-white p-4 hover:bg-mint">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">{item.name}</h2>
                  <p className="mt-1 text-sm text-ink/60">{item.purchasePlace || "購入場所未設定"}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <ShoppingInfo label="現在在庫" value={item.currentStock === null ? "未入力" : `${item.currentStock}${item.unit}`} />
                <ShoppingInfo label="次回購入目安日" value={formatDateLabel(item.nextPurchaseDate)} />
                <ShoppingInfo label="推奨購入数" value={item.lastPurchase ? `${item.lastPurchase.quantity}${item.unit}` : "未計算"} />
                <ShoppingInfo label="カテゴリ" value={item.category || "未設定"} />
              </dl>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="買い物リストは空です" message="購入推奨またはそろそろの商品が出ると、ここに表示されます。" href="/items" actionLabel="商品一覧を見る" />
      )}
    </div>
  );
}

function ShoppingInfo({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold text-ink/50">{label}</dt>
      <dd className="mt-1 font-bold text-ink">{value}</dd>
    </div>
  );
}
