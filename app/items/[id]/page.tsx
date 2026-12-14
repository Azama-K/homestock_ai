"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Bot, Pencil, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { PurchaseHistoryForm } from "@/components/ItemForm";
import { StatusBadge } from "@/components/StatusBadge";
import { LoadingState, useAppData } from "@/components/useAppData";
import { formatDateLabel, formatUsage, sortHistoriesByDate } from "@/lib/calculations";
import { getDummyRecommendations } from "@/lib/recommendations";
import type { PurchaseHistory } from "@/lib/types";

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const { actions, itemsWithMetrics, isReady } = useAppData();
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [editingHistory, setEditingHistory] = useState<PurchaseHistory | null>(null);
  const item = itemsWithMetrics.find((current) => current.id === params.id);

  if (!isReady) {
    return <LoadingState />;
  }

  if (!item) {
    return <EmptyState title="商品が見つかりません" message="削除済み、またはURLが正しくない可能性があります。" href="/items" actionLabel="一覧に戻る" />;
  }

  const histories = sortHistoriesByDate(item.histories).reverse();
  const recommendations = getDummyRecommendations(item);

  return (
    <div>
      <PageHeader
        title={item.name}
        description={item.memo || "購入履歴を追加すると、使用ペースと次回購入目安日が更新されます。"}
        actions={
          <Link href={`/items/${item.id}/edit`} className="focus-ring inline-flex items-center gap-2 rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-mint">
            <Pencil className="h-4 w-4" />
            編集
          </Link>
        }
      />

      <section className="grid gap-4 md:grid-cols-4">
        <Metric label="ステータス" value={<StatusBadge status={item.status} />} />
        <Metric label="推定月間使用数" value={formatUsage(item.estimatedMonthlyUsage, item.unit)} />
        <Metric label="次回購入目安日" value={formatDateLabel(item.nextPurchaseDate)} />
        <Metric label="現在在庫" value={item.currentStock === null ? "未入力" : `${item.currentStock}${item.unit}`} />
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="rounded-md border border-black/10 bg-white p-4 md:p-5">
            <h2 className="text-lg font-bold text-ink">商品情報</h2>
            <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
              <Info label="カテゴリ" value={item.category || "未設定"} />
              <Info label="単位" value={item.unit} />
              <Info label="通常価格" value={item.usualPrice ? `${item.usualPrice.toLocaleString("ja-JP")}円` : "未入力"} />
              <Info label="よく買う場所" value={item.purchasePlace || "未設定"} />
              <Info label="在庫数の手動管理" value={item.useStockManagement ? "する" : "しない"} />
              <Info label="最終購入日" value={item.lastPurchase ? formatDateLabel(item.lastPurchase.purchaseDate) : "未登録"} />
            </dl>
          </section>

          <section className="rounded-md border border-black/10 bg-white p-4 md:p-5">
            <h2 className="text-lg font-bold text-ink">購入履歴</h2>
            <div className="mt-4 divide-y divide-black/10">
              {histories.length > 0 ? histories.map((history) => (
                <div key={history.id} className="grid gap-3 py-3 text-sm md:grid-cols-[1fr_0.7fr_0.8fr_1fr_auto] md:items-center">
                  <span className="font-bold text-ink">{formatDateLabel(history.purchaseDate)}</span>
                  <span>{history.quantity}{item.unit}</span>
                  <span>{history.totalPrice.toLocaleString("ja-JP")}円</span>
                  <span className="text-ink/60">{history.purchasePlace || "場所未入力"}</span>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingHistory(history)}
                      className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-black/10 text-ink/70 hover:bg-mint"
                      aria-label={`${formatDateLabel(history.purchaseDate)}の購入履歴を編集`}
                      title="編集"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!window.confirm("この購入履歴を削除しますか？予測にも反映されます。")) return;
                        void actions.deletePurchaseHistory(history.id).then((deleted) => {
                          if (deleted && editingHistory?.id === history.id) setEditingHistory(null);
                        });
                      }}
                      className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-black/10 text-coral hover:bg-red-50"
                      aria-label={`${formatDateLabel(history.purchaseDate)}の購入履歴を削除`}
                      title="削除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {history.memo ? <p className="text-ink/55 md:col-span-5">{history.memo}</p> : null}
                </div>
              )) : (
                <p className="py-4 text-sm text-ink/60">購入履歴はまだありません。</p>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          {editingHistory ? (
            <PurchaseHistoryForm
              key={editingHistory.id}
              itemId={item.id}
              initialHistory={editingHistory}
              defaultPlace={item.purchasePlace}
              defaultUnitPrice={item.usualPrice}
              title="購入履歴を編集"
              submitLabel="保存する"
              onCancel={() => setEditingHistory(null)}
              onSubmit={async (history) => {
                const saved = await actions.updatePurchaseHistory(history);
                if (saved) setEditingHistory(null);
                return saved;
              }}
            />
          ) : (
            <PurchaseHistoryForm
              itemId={item.id}
              defaultPlace={item.purchasePlace}
              defaultUnitPrice={item.usualPrice}
              onSubmit={(history) => actions.addPurchaseHistory(history)}
            />
          )}

          <section className="rounded-md border border-black/10 bg-white p-4 md:p-5">
            <button
              type="button"
              onClick={() => setShowRecommendations((current) => !current)}
              className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 text-sm font-bold text-white hover:bg-ink/90"
            >
              <Bot className="h-4 w-4" />
              おすすめを表示
            </button>
            {showRecommendations ? (
              <div className="mt-4 space-y-3">
                {recommendations.map((recommendation) => (
                  <div key={recommendation.type} className="rounded-md border border-black/10 p-3">
                    <p className="text-xs font-bold text-leaf">{labelRecommendationType(recommendation.type)}</p>
                    <h3 className="mt-1 font-bold text-ink">{recommendation.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-ink/65">{recommendation.reason}</p>
                    <p className="mt-2 text-sm font-bold text-ink">想定価格 {recommendation.estimatedPrice.toLocaleString("ja-JP")}円</p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border border-black/10 bg-white p-4">
      <p className="text-xs font-bold text-ink/55">{label}</p>
      <div className="mt-2 text-base font-bold text-ink">{value}</div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-bold text-ink/55">{label}</dt>
      <dd className="mt-1 text-ink">{value}</dd>
    </div>
  );
}

function labelRecommendationType(type: string): string {
  if (type === "cost_performance") return "コスパ重視のおすすめ";
  if (type === "high_rating") return "評価重視のおすすめ";
  return "いつもの商品に近い代替品";
}
