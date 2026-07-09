"use client";

import { useRouter } from "next/navigation";
import { ItemForm } from "@/components/ItemForm";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";
import { addPurchaseHistory, upsertItem } from "@/lib/storage";

export default function NewItemPage() {
  const router = useRouter();
  const { data, setData, isReady } = useAppData();

  return (
    <div>
      <PageHeader title="商品登録" description="商品情報と初回購入履歴を登録します。在庫数は任意です。" />
      {!isReady ? (
        <LoadingState />
      ) : (
        <ItemForm
        requireInitialHistory
        submitLabel="登録する"
        onSubmit={({ item, initialHistory }) => {
          const withItem = upsertItem(data, item);
          const nextData = initialHistory ? addPurchaseHistory(withItem, initialHistory) : withItem;
          setData(nextData);
          router.push(`/items/${item.id}`);
        }}
        />
      )}
    </div>
  );
}
