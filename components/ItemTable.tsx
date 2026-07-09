"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { formatDateLabel, formatUsage } from "@/lib/calculations";
import type { ItemWithMetrics } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export function ItemTable({
  items,
  onDelete
}: {
  items: ItemWithMetrics[];
  onDelete?: (itemId: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-black/10 bg-white">
      <div className="hidden grid-cols-[1.4fr_0.8fr_1fr_1fr_1.2fr_0.8fr_1fr] gap-3 border-b border-black/10 bg-zinc-50 px-4 py-3 text-xs font-bold text-ink/60 md:grid">
        <span>商品名</span>
        <span>カテゴリ</span>
        <span>最終購入日</span>
        <span>推定月間使用数</span>
        <span>次回購入目安日</span>
        <span>ステータス</span>
        <span className="text-right">操作</span>
      </div>
      <div className="divide-y divide-black/10">
        {items.map((item) => (
          <div key={item.id} className="grid gap-3 px-4 py-4 md:grid-cols-[1.4fr_0.8fr_1fr_1fr_1.2fr_0.8fr_1fr] md:items-center">
            <div>
              <Link href={`/items/${item.id}`} className="focus-ring rounded-sm font-bold text-ink hover:text-leaf">
                {item.name}
              </Link>
              {item.memo ? <p className="mt-1 line-clamp-1 text-xs text-ink/55">{item.memo}</p> : null}
            </div>
            <Meta label="カテゴリ" value={item.category || "未設定"} />
            <Meta label="最終購入日" value={item.lastPurchase ? formatDateLabel(item.lastPurchase.purchaseDate) : "未登録"} />
            <Meta label="推定月間使用数" value={formatUsage(item.estimatedMonthlyUsage, item.unit)} />
            <Meta label="次回購入目安日" value={formatDateLabel(item.nextPurchaseDate)} />
            <div className="flex items-center justify-between md:block">
              <span className="text-xs font-bold text-ink/50 md:hidden">ステータス</span>
              <StatusBadge status={item.status} />
            </div>
            <div className="flex justify-end gap-2">
              <IconLink href={`/items/${item.id}`} label="詳細">
                <Eye className="h-4 w-4" />
              </IconLink>
              <IconLink href={`/items/${item.id}/edit`} label="編集">
                <Pencil className="h-4 w-4" />
              </IconLink>
              {onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-black/10 text-coral hover:bg-red-50"
                  aria-label={`${item.name}を削除`}
                  title="削除"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 md:block">
      <span className="text-xs font-bold text-ink/50 md:hidden">{label}</span>
      <span className="text-sm text-ink/80">{value}</span>
    </div>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-black/10 text-ink/70 hover:bg-mint hover:text-ink"
      aria-label={label}
      title={label}
    >
      {children}
    </Link>
  );
}
