import type { Item, ItemStatus, PurchaseHistory } from "@/lib/types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function sortHistoriesByDate(histories: PurchaseHistory[]): PurchaseHistory[] {
  return [...histories].sort((a, b) => {
    const aPurchaseTime = parseDateTime(a.purchaseDate);
    const bPurchaseTime = parseDateTime(b.purchaseDate);
    if (Number.isFinite(aPurchaseTime) && !Number.isFinite(bPurchaseTime)) return -1;
    if (!Number.isFinite(aPurchaseTime) && Number.isFinite(bPurchaseTime)) return 1;
    const byDate = aPurchaseTime - bPurchaseTime;
    if (Number.isFinite(byDate) && byDate !== 0) return byDate;
    const byCreatedAt = parseDateTime(a.createdAt) - parseDateTime(b.createdAt);
    return Number.isFinite(byCreatedAt) ? byCreatedAt : 0;
  });
}

export function calculateEstimatedMonthlyUsage(histories: PurchaseHistory[]): number | null {
  const sorted = sortHistoriesByDate(histories);
  if (sorted.length < 2) return null;

  const intervals: number[] = [];
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    const elapsedDays = daysBetween(previous.purchaseDate, current.purchaseDate);
    const elapsedMonths = elapsedDays / 30;
    if (elapsedMonths > 0 && previous.quantity > 0) {
      intervals.push(previous.quantity / elapsedMonths);
    }
  }

  const recentIntervals = intervals.slice(-3);
  if (recentIntervals.length === 0) return null;
  const average = recentIntervals.reduce((sum, value) => sum + value, 0) / recentIntervals.length;
  return Number.isFinite(average) && average > 0 ? roundToTwo(average) : null;
}

export function calculateNextPurchaseDate(
  histories: PurchaseHistory[],
  estimatedMonthlyUsage: number | null
): string | null {
  if (!estimatedMonthlyUsage || estimatedMonthlyUsage <= 0) return null;
  const sorted = sortHistoriesByDate(histories);
  const lastPurchase = sorted.at(-1);
  if (!lastPurchase || lastPurchase.quantity <= 0) return null;

  const monthsUntilNext = lastPurchase.quantity / estimatedMonthlyUsage;
  const daysUntilNext = Math.round(monthsUntilNext * 30);
  const nextDate = new Date(`${lastPurchase.purchaseDate}T00:00:00`);
  if (Number.isNaN(nextDate.getTime())) return null;
  nextDate.setDate(nextDate.getDate() + daysUntilNext);
  return toDateInputValue(nextDate);
}

export function determineItemStatus(
  item: Item,
  nextPurchaseDate: string | null,
  referenceDate: Date = new Date()
): ItemStatus {
  if (item.useStockManagement && item.currentStock === 0) return "購入推奨";
  if (!nextPurchaseDate) return "予測不可";

  const today = startOfDay(referenceDate);
  const next = new Date(`${nextPurchaseDate}T00:00:00`);
  if (Number.isNaN(next.getTime())) return "予測不可";

  const diffDays = Math.ceil((next.getTime() - today.getTime()) / MS_PER_DAY);
  if (diffDays < 0) return "購入推奨";
  if (diffDays < 14) return "そろそろ";
  return "OK";
}

export function getLastPurchase(histories: PurchaseHistory[]): PurchaseHistory | null {
  return sortHistoriesByDate(histories).at(-1) ?? null;
}

export function formatDateLabel(dateValue: string | null): string {
  if (!dateValue) return "購入履歴が増えると予測できます";
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "日付不明";
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(date);
}

export function formatUsage(value: number | null, unit: string): string {
  if (!value) return "予測不可";
  return `月${value.toLocaleString("ja-JP", { maximumFractionDigits: 2 })}${unit}`;
}

export function statusClassName(status: ItemStatus): string {
  switch (status) {
    case "購入推奨":
      return "bg-coral text-white";
    case "そろそろ":
      return "bg-amber-100 text-amber-900 ring-1 ring-amberline/30";
    case "OK":
      return "bg-mint text-leaf";
    default:
      return "bg-zinc-100 text-zinc-700";
  }
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysBetween(from: string, to: string): number {
  const fromDate = new Date(`${from}T00:00:00`);
  const toDate = new Date(`${to}T00:00:00`);
  if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) return 0;
  return Math.max(0, (toDate.getTime() - fromDate.getTime()) / MS_PER_DAY);
}

function parseDateTime(value: string): number {
  const time = new Date(value.includes("T") ? value : `${value}T00:00:00`).getTime();
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

function startOfDay(date: Date): Date {
  const today = new Date(date);
  today.setHours(0, 0, 0, 0);
  return today;
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}
