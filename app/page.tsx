"use client";

import Link from "next/link";
import { BookOpen, ListChecks, PlusCircle, RefreshCcw, ShoppingCart, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";

export default function HomePage() {
  const { itemsWithMetrics, isReady, resetSamples } = useAppData();
  const purchaseRecommended = itemsWithMetrics.filter((item) => item.status === "購入推奨").length;
  const soon = itemsWithMetrics.filter((item) => item.status === "そろそろ").length;

  return (
    <div>
      <PageHeader
        title="HomeStock AI"
        description="購入履歴だけで、日用品を次にいつ買うべきかを見える化します。使用量の毎回入力は不要です。"
        actions={
          <button
            type="button"
            onClick={resetSamples}
            className="focus-ring inline-flex items-center gap-2 rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-mint"
          >
            <RefreshCcw className="h-4 w-4" />
            サンプル復元
          </button>
        }
      />

      {!isReady ? <LoadingState /> : null}

      <section className="grid gap-3 md:grid-cols-3">
        <SummaryCard label="登録商品数" value={itemsWithMetrics.length} tone="default" />
        <SummaryCard label="購入推奨の商品数" value={purchaseRecommended} tone="danger" />
        <SummaryCard label="そろそろ購入が必要" value={soon} tone="warning" />
      </section>

      <section className="mt-6 grid gap-3 md:grid-cols-4">
        <HomeAction href="/items/new" icon={<PlusCircle className="h-5 w-5" />} title="商品を登録" text="初回購入履歴も一緒に登録できます。" />
        <HomeAction href="/items" icon={<ListChecks className="h-5 w-5" />} title="商品一覧" text="検索・カテゴリ絞り込み・ステータス確認。" />
        <HomeAction href="/shopping-list" icon={<ShoppingCart className="h-5 w-5" />} title="買い物リスト" text="購入が近い商品だけをまとめて確認。" />
        <HomeAction href="/docs" icon={<BookOpen className="h-5 w-5" />} title="資料" text="設計書や技術説明書をスマホで確認。" />
      </section>

      <section className="mt-6 rounded-md border border-black/10 bg-white p-5">
        <div className="flex items-center gap-3">
          <TriangleAlert className="h-5 w-5 text-coral" />
          <h2 className="text-lg font-bold text-ink">今見るべき商品</h2>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {itemsWithMetrics
            .filter((item) => item.status === "購入推奨" || item.status === "そろそろ")
            .slice(0, 4)
            .map((item) => (
              <Link key={item.id} href={`/items/${item.id}`} className="focus-ring rounded-md border border-black/10 p-4 hover:bg-mint">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-ink">{item.name}</span>
                  <span className={item.status === "購入推奨" ? "text-sm font-bold text-coral" : "text-sm font-bold text-amberline"}>{item.status}</span>
                </div>
                <p className="mt-1 text-sm text-ink/60">{item.purchasePlace || "購入場所未設定"}</p>
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: number; tone: "default" | "danger" | "warning" }) {
  const toneClass = tone === "danger" ? "text-coral" : tone === "warning" ? "text-amberline" : "text-leaf";
  return (
    <div className="rounded-md border border-black/10 bg-white p-5">
      <p className="text-sm font-bold text-ink/55">{label}</p>
      <p className={`mt-2 text-4xl font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}

function HomeAction({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="focus-ring rounded-md border border-black/10 bg-white p-5 hover:bg-mint">
      <div className="flex items-center gap-3 text-leaf">
        {icon}
        <h2 className="font-bold text-ink">{title}</h2>
      </div>
      <p className="mt-2 text-sm leading-6 text-ink/60">{text}</p>
    </Link>
  );
}
