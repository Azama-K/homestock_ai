"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ItemForm } from "@/components/ItemForm";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, useAppData } from "@/components/useAppData";
import { findPreset } from "@/lib/presetItems";

export default function NewItemPage() {
  return (
    <div>
      <PageHeader title="商品登録" description="商品情報と初回購入履歴を登録します。在庫数は任意です。" />
      <Suspense fallback={<LoadingState />}>
        <NewItemForm />
      </Suspense>
    </div>
  );
}

function NewItemForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, actions, isReady } = useAppData();
  // ホームの「追加候補」から来た場合は ?preset=商品名 で候補が指定される
  const initialPreset = findPreset(searchParams.get("preset") ?? "");
  const existingNames = useMemo(() => data.items.map((item) => item.name), [data.items]);

  if (!isReady) return <LoadingState />;

  return (
    <ItemForm
      key={initialPreset?.name ?? "blank"}
      initialPreset={initialPreset}
      presetExistingNames={existingNames}
      requireInitialHistory
      submitLabel="登録する"
      onSubmit={async ({ item, initialHistory }) => {
        const saved = await actions.saveItem(item, { isNew: true, initialHistory });
        if (saved) router.push(`/items/${item.id}`);
        return saved;
      }}
    />
  );
}
