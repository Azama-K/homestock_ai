"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { LoadingState, useAppData } from "@/components/useAppData";
import { formatDateLabel } from "@/lib/calculations";

export default function RecommendationsPage() {
  const { itemsWithMetrics, isReady } = useAppData();
  const targetItems = itemsWithMetrics.filter((item) => item.status === "購入推奨" || item.status === "そろそろ");

  return (
    <div>
      <PageHeader title="購入推奨一覧" description="そろそろ、またはすでに買い時の商品だけを表示します。" />
      {!isReady ? (
        <LoadingState />
      ) : targetItems.length > 0 ? (
        <div className="overflow-hidden rounded-md border border-black/10 bg-white">
          <div className="divide-y divide-black/10">
            {targetItems.map((item) => (
              <Link key={item.id} href={`/items/${item.id}`} className="focus-ring grid gap-3 px-4 py-4 hover:bg-mint md:grid-cols-[1fr_0.8fr_1fr_1.2fr_0.8fr_1fr] md:items-center">
                <strong className="text-ink">{item.name}</strong>
                <span className="text-sm text-ink/70">{item.category || "未設定"}</span>
                <span className="text-sm text-ink/70">{item.lastPurchase ? formatDateLabel(item.lastPurchase.purchaseDate) : "未登録"}</span>
                <span className="text-sm text-ink/70">{formatDateLabel(item.nextPurchaseDate)}</span>
                <StatusBadge status={item.status} />
                <span className="text-sm text-ink/70">{item.purchasePlace || "未設定"}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState title="今すぐ買うべき商品はありません" message="購入履歴を追加していくと、買い時の商品がここに集まります。" href="/items" actionLabel="商品一覧を見る" />
      )}
    </div>
  );
}
