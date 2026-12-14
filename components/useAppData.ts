"use client";

import { createElement, useMemo } from "react";
import { useAppDataContext } from "@/components/AppDataProvider";
import { enrichItems } from "@/lib/appData";
import type { ItemWithMetrics } from "@/lib/types";

export function useAppData() {
  const { data, isReady, actions } = useAppDataContext();

  const itemsWithMetrics = useMemo<ItemWithMetrics[]>(
    () => enrichItems(data.items, data.purchaseHistories),
    [data.items, data.purchaseHistories]
  );

  return { data, itemsWithMetrics, isReady, actions };
}

export function LoadingState({ message = "読み込み中です" }: { message?: string }) {
  return createElement(
    "div",
    {
      className: "rounded-md border border-black/10 bg-white p-6 text-center text-sm font-medium text-ink/60"
    },
    message
  );
}
