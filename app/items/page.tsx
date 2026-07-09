"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { ItemTable } from "@/components/ItemTable";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";
import { deleteItem } from "@/lib/storage";

export default function ItemsPage() {
  const { data, setData, itemsWithMetrics, isReady } = useAppData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const categories = useMemo(
    () => Array.from(new Set(itemsWithMetrics.map((item) => item.category).filter(Boolean))).sort(),
    [itemsWithMetrics]
  );
  const filteredItems = itemsWithMetrics.filter((item) => {
    const matchesQuery = `${item.name} ${item.category} ${item.purchasePlace}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "all" || item.category === category;
    return matchesQuery && matchesCategory;
  });

  function handleDelete(itemId: string) {
    if (!window.confirm("この商品と購入履歴を削除しますか？")) return;
    setData(deleteItem(data, itemId));
  }

  return (
    <div>
      <PageHeader
        title="商品一覧"
        description="購入履歴から推定された使用ペースと次回購入目安日を確認できます。"
        actions={
          <Link href="/items/new" className="focus-ring inline-flex items-center gap-2 rounded-md bg-leaf px-4 py-2 text-sm font-bold text-white hover:bg-leaf/90">
            <PlusCircle className="h-4 w-4" />
            商品登録
          </Link>
        }
      />

      <section className="mb-4 grid gap-3 rounded-md border border-black/10 bg-white p-4 md:grid-cols-[1fr_220px]">
        <input className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="商品名、カテゴリ、購入場所で検索" />
        <select className="input" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">すべてのカテゴリ</option>
          {categories.map((current) => (
            <option key={current} value={current}>
              {current}
            </option>
          ))}
        </select>
      </section>

      {!isReady ? (
        <LoadingState />
      ) : filteredItems.length > 0 ? (
        <ItemTable items={filteredItems} onDelete={handleDelete} />
      ) : (
        <EmptyState title="商品が見つかりません" message="検索条件を変えるか、新しい商品を登録してください。" href="/items/new" actionLabel="商品を登録" />
      )}
    </div>
  );
}
