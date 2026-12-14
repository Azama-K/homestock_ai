"use client";

import { useRouter } from "next/navigation";
import { ItemForm } from "@/components/ItemForm";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";

export default function NewItemPage() {
  const router = useRouter();
  const { actions, isReady } = useAppData();

  return (
    <div>
      <PageHeader title="商品登録" description="商品情報と初回購入履歴を登録します。在庫数は任意です。" />
      {!isReady ? (
        <LoadingState />
      ) : (
        <ItemForm
        requireInitialHistory
        submitLabel="登録する"
        onSubmit={async ({ item, initialHistory }) => {
          const saved = await actions.saveItem(item, { isNew: true, initialHistory });
          if (saved) router.push(`/items/${item.id}`);
          return saved;
        }}
        />
      )}
    </div>
  );
}
