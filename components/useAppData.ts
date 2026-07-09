"use client";

import { createElement, useEffect, useMemo, useState } from "react";
import { enrichItems, loadAppData, resetToSampleData, saveAppData } from "@/lib/storage";
import type { AppData, ItemWithMetrics } from "@/lib/types";

export function useAppData() {
  const [data, setData] = useState<AppData>({ items: [], purchaseHistories: [] });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setData(loadAppData());
      setIsReady(true);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, []);

  const itemsWithMetrics = useMemo<ItemWithMetrics[]>(
    () => enrichItems(data.items, data.purchaseHistories),
    [data.items, data.purchaseHistories]
  );

  function commit(nextData: AppData) {
    setData(nextData);
    saveAppData(nextData);
  }

  function resetSamples() {
    setData(resetToSampleData());
  }

  return {
    data,
    itemsWithMetrics,
    isReady,
    setData: commit,
    resetSamples
  };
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
