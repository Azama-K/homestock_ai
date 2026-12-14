"use client";

import Link from "next/link";
import { ListChecks, Plus, PlusCircle, ShoppingCart, Sparkles, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";
import { pickHomeSuggestions } from "@/lib/presetItems";

export default function HomePage() {
  const { itemsWithMetrics, isReady } = useAppData();
  const purchaseRecommended = itemsWithMetrics.filter((item) => item.status === "購入推奨").length;
  const soon = itemsWithMetrics.filter((item) => item.status === "そろそろ").length;
  const suggestions = pickHomeSuggestions(itemsWithMetrics.map((item) => item.name), 8);
  const attentionItems = itemsWithMetrics.filter((item) => item.status === "購入推奨" || item.status === "そろそろ").slice(0, 4);

  return (
    <div>
      <PageHeader
        title="HomeStock AI"
        description="購入履歴だけで、日用品を次にいつ買うべきかを見える化します。使用量の毎回入力は不要です。"
      />

      {!isReady ? <LoadingState /> : null}

      <section className="grid gap-3 md:grid-cols-3">
        <SummaryCard label="登録商品数" value={itemsWithMetrics.length} tone="default" />
        <SummaryCard label="購入推奨の商品数" value={purchaseRecommended} tone="danger" />
        <SummaryCard label="そろそろ購入が必要" value={soon} tone="warning" />
      </section>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        <HomeAction href="/items/new" icon={<PlusCircle className="h-5 w-5" />} title="商品を登録" text="初回購入履歴も一緒に登録できます。" />
        <HomeAction href="/items" icon={<ListChecks className="h-5 w-5" />} title="商品一覧" text="検索・カテゴリ絞り込み・ステータス確認。" />
        <HomeAction href="/shopping-list" icon={<ShoppingCart className="h-5 w-5" />} title="買い物リスト" text="購入が近い商品だけをまとめて確認。" />
      </section>

      <section className="mt-6 rounded-md border border-black/10 bg-white p-5">
        <div className="flex items-center gap-3">
          <TriangleAlert className="h-5 w-5 text-coral" />
          <h2 className="text-lg font-bold text-ink">今見るべき商品</h2>
        </div>
        {isReady && attentionItems.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-ink/60">
            {itemsWithMetrics.length === 0 ? (
              <>
                まだ商品が登録されていません。
                <Link href="/items/new" className="focus-ring rounded-sm font-bold text-leaf underline underline-offset-2">
                  商品を登録
                </Link>
                すると、次に買う時期がここに表示されます。
              </>
            ) : (
              "今すぐ購入が必要な商品はありません。"
            )}
          </p>
        ) : null}
        <div className="mt-4 grid gap-3 empty:hidden md:grid-cols-2">
          {attentionItems.map((item) => (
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

      {isReady && suggestions.length > 0 ? (
        <section className="mt-6 rounded-md border border-black/10 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-leaf" aria-hidden="true" />
              <h2 className="text-lg font-bold text-ink">追加候補</h2>
            </div>
            <Link href="/items/new" className="focus-ring rounded-sm text-sm font-bold text-leaf underline underline-offset-2">
              ほかの候補
            </Link>
          </div>
          <p className="mt-1 text-sm text-ink/60">よく買う日用品です。タップすると、商品名などが入った状態で登録画面が開きます。</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {suggestions.map((preset) => (
              <Link
                key={preset.name}
                href={`/items/new?preset=${encodeURIComponent(preset.name)}`}
                className="focus-ring inline-flex items-center gap-1 rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-bold text-ink hover:border-leaf/40 hover:bg-mint"
              >
                <Plus className="h-3.5 w-3.5 text-leaf" aria-hidden="true" />
                {preset.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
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
