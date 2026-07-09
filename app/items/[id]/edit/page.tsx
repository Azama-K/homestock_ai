"use client";

import { useRouter, useParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { ItemForm } from "@/components/ItemForm";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";
import { upsertItem } from "@/lib/storage";

export default function EditItemPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data, setData, isReady } = useAppData();
  const item = data.items.find((current) => current.id === params.id);

  if (!isReady) {
    return <LoadingState />;
  }

  if (!item) {
    return <EmptyState title="商品が見つかりません" message="削除済み、またはURLが正しくない可能性があります。" href="/items" actionLabel="一覧に戻る" />;
  }

  return (
    <div>
      <PageHeader title="商品編集" description="商品情報を更新します。購入履歴は詳細画面から追加できます。" />
      <ItemForm
        initialItem={item}
        submitLabel="更新する"
        onSubmit={({ item: updatedItem }) => {
          setData(upsertItem(data, updatedItem));
          router.push(`/items/${updatedItem.id}`);
        }}
      />
    </div>
  );
}
