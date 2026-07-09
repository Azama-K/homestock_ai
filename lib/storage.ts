"use client";

import {
  calculateEstimatedMonthlyUsage,
  calculateNextPurchaseDate,
  determineItemStatus,
  getLastPurchase
} from "@/lib/calculations";
import { sampleData } from "@/lib/sampleData";
import type { AppData, Item, ItemWithMetrics, PurchaseHistory } from "@/lib/types";

const STORAGE_KEY = "homestock-ai:data:v1";

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function loadAppData(): AppData {
  if (typeof window === "undefined") return sampleData;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveAppData(sampleData);
    return sampleData;
  }

  try {
    const parsed = JSON.parse(raw) as AppData;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      purchaseHistories: Array.isArray(parsed.purchaseHistories) ? parsed.purchaseHistories : []
    };
  } catch {
    saveAppData(sampleData);
    return sampleData;
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetToSampleData(): AppData {
  saveAppData(sampleData);
  return sampleData;
}

export function enrichItems(items: Item[], purchaseHistories: PurchaseHistory[]): ItemWithMetrics[] {
  return items.map((item) => {
    const histories = purchaseHistories.filter((history) => history.itemId === item.id);
    const estimatedMonthlyUsage = calculateEstimatedMonthlyUsage(histories);
    const nextPurchaseDate = calculateNextPurchaseDate(histories, estimatedMonthlyUsage);
    return {
      ...item,
      histories,
      lastPurchase: getLastPurchase(histories),
      estimatedMonthlyUsage,
      nextPurchaseDate,
      status: determineItemStatus(item, nextPurchaseDate)
    };
  });
}

export function upsertItem(data: AppData, item: Item): AppData {
  const exists = data.items.some((current) => current.id === item.id);
  const items = exists
    ? data.items.map((current) => (current.id === item.id ? item : current))
    : [item, ...data.items];
  const nextData = { ...data, items };
  saveAppData(nextData);
  return nextData;
}

export function deleteItem(data: AppData, itemId: string): AppData {
  const nextData = {
    items: data.items.filter((item) => item.id !== itemId),
    purchaseHistories: data.purchaseHistories.filter((history) => history.itemId !== itemId)
  };
  saveAppData(nextData);
  return nextData;
}

export function addPurchaseHistory(data: AppData, history: PurchaseHistory): AppData {
  const nextData = {
    ...data,
    purchaseHistories: [history, ...data.purchaseHistories]
  };
  saveAppData(nextData);
  return nextData;
}

export function updatePurchaseHistory(data: AppData, history: PurchaseHistory): AppData {
  const nextData = {
    ...data,
    purchaseHistories: data.purchaseHistories.map((current) =>
      current.id === history.id ? history : current
    )
  };
  saveAppData(nextData);
  return nextData;
}

export function deletePurchaseHistory(data: AppData, historyId: string): AppData {
  const nextData = {
    ...data,
    purchaseHistories: data.purchaseHistories.filter((history) => history.id !== historyId)
  };
  saveAppData(nextData);
  return nextData;
}
