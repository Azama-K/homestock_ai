"use client";

import { useMemo, useState } from "react";
import type { Item, PurchaseHistory } from "@/lib/types";
import { PresetPicker } from "@/components/PresetPicker";
import { createId } from "@/lib/appData";
import type { PresetItem } from "@/lib/presetItems";
import { toDateInputValue } from "@/lib/calculations";

type SubmitResult = void | boolean | Promise<void | boolean>;

export type ItemFormResult = {
  item: Item;
  initialHistory?: PurchaseHistory;
};

type ItemFormState = {
  name: string;
  category: string;
  unit: string;
  usualPrice: string;
  purchasePlace: string;
  memo: string;
  currentStock: string;
  useStockManagement: boolean;
};

type HistoryFormState = {
  purchaseDate: string;
  quantity: string;
  unitPrice: string;
  totalPrice: string;
  purchasePlace: string;
  memo: string;
};

export function ItemForm({
  initialItem,
  initialPreset,
  presetExistingNames,
  requireInitialHistory,
  onSubmit,
  submitLabel
}: {
  initialItem?: Item;
  // 候補から始める場合の初期値(ホームの「追加候補」から来たとき)
  initialPreset?: PresetItem;
  // 指定すると「よく使う日用品から選ぶ」を表示する。登録済みの商品名を渡すと候補から外す。
  presetExistingNames?: string[];
  requireInitialHistory?: boolean;
  // falseを返すと保存失敗として扱う(Promiseでも可)
  onSubmit: (result: ItemFormResult) => SubmitResult;
  submitLabel: string;
}) {
  const today = useMemo(() => toDateInputValue(new Date()), []);
  const [itemForm, setItemForm] = useState<ItemFormState>({
    name: initialItem?.name ?? initialPreset?.name ?? "",
    category: initialItem?.category ?? initialPreset?.category ?? "",
    unit: initialItem?.unit ?? initialPreset?.unit ?? "個",
    usualPrice: initialItem?.usualPrice ? String(initialItem.usualPrice) : "",
    purchasePlace: initialItem?.purchasePlace ?? "",
    memo: initialItem?.memo ?? "",
    currentStock: initialItem?.currentStock === null || initialItem?.currentStock === undefined ? "" : String(initialItem.currentStock),
    useStockManagement: initialItem?.useStockManagement ?? false
  });
  const [historyForm, setHistoryForm] = useState<HistoryFormState>({
    purchaseDate: today,
    quantity: "1",
    unitPrice: initialItem?.usualPrice ? String(initialItem.usualPrice) : "",
    totalPrice: initialItem?.usualPrice ? String(initialItem.usualPrice) : "",
    purchasePlace: initialItem?.purchasePlace ?? "",
    memo: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateItem<K extends keyof ItemFormState>(key: K, value: ItemFormState[K]) {
    setItemForm((current) => ({ ...current, [key]: value }));
    if (key === "purchasePlace") {
      setHistoryForm((current) => (current.purchasePlace ? current : { ...current, purchasePlace: String(value) }));
    }
    if (key === "usualPrice") {
      setHistoryForm((current) => {
        if (current.unitPrice) return current;
        const quantity = Number(current.quantity);
        const unitPrice = Number(value);
        return {
          ...current,
          unitPrice: String(value),
          totalPrice: quantity > 0 && unitPrice >= 0 ? String(Math.round(quantity * unitPrice)) : current.totalPrice
        };
      });
    }
  }

  function updateHistory<K extends keyof HistoryFormState>(key: K, value: HistoryFormState[K]) {
    setHistoryForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "quantity" || key === "unitPrice") {
        const quantity = Number(key === "quantity" ? value : next.quantity);
        const unitPrice = Number(key === "unitPrice" ? value : next.unitPrice);
        next.totalPrice = quantity > 0 && unitPrice >= 0 ? String(Math.round(quantity * unitPrice)) : next.totalPrice;
      }
      return next;
    });
  }

  function applyPreset(preset: PresetItem) {
    setItemForm((current) => ({ ...current, name: preset.name, category: preset.category, unit: preset.unit }));
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");

    if (!itemForm.name.trim()) {
      setError("商品名を入力してください。");
      return;
    }
    if (requireInitialHistory && (!historyForm.purchaseDate || Number(historyForm.quantity) <= 0)) {
      setError("初回購入履歴の購入日と購入数量を入力してください。");
      return;
    }
    if (!isValidDateInput(historyForm.purchaseDate)) {
      setError("購入日を正しく入力してください。");
      return;
    }

    const now = new Date().toISOString();
    const itemId = initialItem?.id ?? createId();
    const item: Item = {
      id: itemId,
      name: itemForm.name.trim(),
      category: itemForm.category.trim(),
      unit: itemForm.unit.trim() || "個",
      usualPrice: toNumber(itemForm.usualPrice),
      purchasePlace: itemForm.purchasePlace.trim(),
      memo: itemForm.memo.trim(),
      currentStock: itemForm.currentStock === "" ? null : toNumber(itemForm.currentStock),
      useStockManagement: itemForm.useStockManagement,
      createdAt: initialItem?.createdAt ?? now,
      updatedAt: now
    };

    const initialHistory =
      requireInitialHistory && historyForm.purchaseDate
        ? buildHistory(itemId, historyForm)
        : undefined;

    setIsSubmitting(true);
    try {
      await onSubmit({ item, initialHistory });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error ? <div className="rounded-md bg-red-50 px-4 py-3 text-sm font-medium text-coral">{error}</div> : null}
      {presetExistingNames && !initialItem ? (
        <PresetPicker existingNames={presetExistingNames} currentName={itemForm.name} onSelect={applyPreset} />
      ) : null}
      <section className="rounded-md border border-black/10 bg-white p-4 md:p-5">
        <h2 className="text-lg font-bold text-ink">商品情報</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="商品名" required>
            <input className="input" value={itemForm.name} onChange={(event) => updateItem("name", event.target.value)} />
          </Field>
          <Field label="カテゴリ">
            <input className="input" value={itemForm.category} onChange={(event) => updateItem("category", event.target.value)} />
          </Field>
          <Field label="単位">
            <input className="input" value={itemForm.unit} onChange={(event) => updateItem("unit", event.target.value)} placeholder="個、袋、本など" />
          </Field>
          <Field label="通常価格">
            <input className="input" type="number" min="0" value={itemForm.usualPrice} onChange={(event) => updateItem("usualPrice", event.target.value)} />
          </Field>
          <Field label="よく買う場所">
            <input className="input" value={itemForm.purchasePlace} onChange={(event) => updateItem("purchasePlace", event.target.value)} />
          </Field>
          <Field label="現在在庫">
            <input className="input" type="number" min="0" step="0.1" value={itemForm.currentStock} onChange={(event) => updateItem("currentStock", event.target.value)} placeholder="任意" />
          </Field>
          <label className="flex items-center gap-3 rounded-md border border-black/10 px-3 py-3 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={itemForm.useStockManagement}
              onChange={(event) => updateItem("useStockManagement", event.target.checked)}
              className="h-4 w-4 accent-leaf"
            />
            在庫数を手動管理する
          </label>
          <Field label="メモ">
            <textarea className="input min-h-24" value={itemForm.memo} onChange={(event) => updateItem("memo", event.target.value)} />
          </Field>
        </div>
      </section>

      {requireInitialHistory ? (
        <section className="rounded-md border border-black/10 bg-white p-4 md:p-5">
          <h2 className="text-lg font-bold text-ink">初回購入履歴</h2>
          <HistoryFields historyForm={historyForm} updateHistory={updateHistory} />
        </section>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="focus-ring w-full rounded-md bg-leaf px-5 py-3 font-bold text-white hover:bg-leaf/90 disabled:opacity-60 md:w-auto"
      >
        {isSubmitting ? "保存中..." : submitLabel}
      </button>
    </form>
  );
}

export function PurchaseHistoryForm({
  itemId,
  initialHistory,
  defaultPlace,
  defaultUnitPrice,
  onSubmit,
  onCancel,
  submitLabel = "追加する",
  title = "購入履歴を追加"
}: {
  itemId: string;
  initialHistory?: PurchaseHistory;
  defaultPlace?: string;
  defaultUnitPrice?: number;
  onSubmit: (history: PurchaseHistory) => SubmitResult;
  onCancel?: () => void;
  submitLabel?: string;
  title?: string;
}) {
  const today = useMemo(() => toDateInputValue(new Date()), []);
  const [historyForm, setHistoryForm] = useState<HistoryFormState>({
    purchaseDate: initialHistory?.purchaseDate ?? today,
    quantity: initialHistory ? String(initialHistory.quantity) : "1",
    unitPrice: initialHistory ? String(initialHistory.unitPrice) : defaultUnitPrice ? String(defaultUnitPrice) : "",
    totalPrice: initialHistory ? String(initialHistory.totalPrice) : defaultUnitPrice ? String(defaultUnitPrice) : "",
    purchasePlace: initialHistory?.purchasePlace ?? defaultPlace ?? "",
    memo: initialHistory?.memo ?? ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateHistory<K extends keyof HistoryFormState>(key: K, value: HistoryFormState[K]) {
    setHistoryForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "quantity" || key === "unitPrice") {
        const quantity = Number(key === "quantity" ? value : next.quantity);
        const unitPrice = Number(key === "unitPrice" ? value : next.unitPrice);
        next.totalPrice = quantity > 0 && unitPrice >= 0 ? String(Math.round(quantity * unitPrice)) : next.totalPrice;
      }
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");
    if (!historyForm.purchaseDate || Number(historyForm.quantity) <= 0) {
      setError("購入日と購入数量を入力してください。");
      return;
    }
    if (!isValidDateInput(historyForm.purchaseDate)) {
      setError("購入日を正しく入力してください。");
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await onSubmit(buildHistory(itemId, historyForm, initialHistory));
      if (result !== false) setHistoryForm((current) => ({ ...current, quantity: "1", memo: "" }));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-black/10 bg-white p-4 md:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="focus-ring rounded-md border border-black/10 px-3 py-1.5 text-sm font-bold text-ink/70 hover:bg-zinc-50">
            キャンセル
          </button>
        ) : null}
      </div>
      {error ? <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-coral">{error}</div> : null}
      <HistoryFields historyForm={historyForm} updateHistory={updateHistory} />
      <button
        type="submit"
        disabled={isSubmitting}
        className="focus-ring mt-4 w-full rounded-md bg-leaf px-5 py-3 font-bold text-white hover:bg-leaf/90 disabled:opacity-60 md:w-auto"
      >
        {isSubmitting ? "保存中..." : submitLabel}
      </button>
    </form>
  );
}

function HistoryFields({
  historyForm,
  updateHistory
}: {
  historyForm: HistoryFormState;
  updateHistory: <K extends keyof HistoryFormState>(key: K, value: HistoryFormState[K]) => void;
}) {
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <Field label="購入日" required>
        <input className="input" type="date" value={historyForm.purchaseDate} onChange={(event) => updateHistory("purchaseDate", event.target.value)} />
      </Field>
      <Field label="購入数量" required>
        <input className="input" type="number" min="0.1" step="0.1" value={historyForm.quantity} onChange={(event) => updateHistory("quantity", event.target.value)} />
      </Field>
      <Field label="単価">
        <input className="input" type="number" min="0" value={historyForm.unitPrice} onChange={(event) => updateHistory("unitPrice", event.target.value)} />
      </Field>
      <Field label="合計金額">
        <input className="input" type="number" min="0" value={historyForm.totalPrice} onChange={(event) => updateHistory("totalPrice", event.target.value)} />
      </Field>
      <Field label="購入場所">
        <input className="input" value={historyForm.purchasePlace} onChange={(event) => updateHistory("purchasePlace", event.target.value)} />
      </Field>
      <Field label="メモ">
        <textarea className="input min-h-20" value={historyForm.memo} onChange={(event) => updateHistory("memo", event.target.value)} />
      </Field>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-ink/75">
        {label}
        {required ? <span className="text-coral"> *</span> : null}
      </span>
      {children}
    </label>
  );
}

function buildHistory(itemId: string, form: HistoryFormState, initialHistory?: PurchaseHistory): PurchaseHistory {
  return {
    id: initialHistory?.id ?? createId(),
    itemId,
    purchaseDate: form.purchaseDate,
    quantity: toNumber(form.quantity),
    unitPrice: toNumber(form.unitPrice),
    totalPrice: toNumber(form.totalPrice),
    purchasePlace: form.purchasePlace.trim(),
    memo: form.memo.trim(),
    createdAt: initialHistory?.createdAt ?? new Date().toISOString()
  };
}

function isValidDateInput(value: string): boolean {
  if (!value) return false;
  return !Number.isNaN(new Date(`${value}T00:00:00`).getTime());
}

function toNumber(value: string): number {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}
