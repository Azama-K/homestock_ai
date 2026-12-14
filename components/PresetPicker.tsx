"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { filterPresets, findPreset, getUnregisteredPresets, presetCategories, type PresetItem } from "@/lib/presetItems";

const COLLAPSED_COUNT = 12;

// 先頭から決まった件数だけにする。選択中の候補は隠れないよう先頭に出す。
function collapse(presets: PresetItem[], selected: PresetItem | undefined): PresetItem[] {
  const head = presets.slice(0, COLLAPSED_COUNT);
  if (!selected || head.some((preset) => preset.name === selected.name)) return head;
  return [selected, ...head.slice(0, COLLAPSED_COUNT - 1)];
}

// 商品登録画面の「よく使う日用品から選ぶ」。選ぶと商品名・カテゴリ・単位が入る。
export function PresetPicker({
  existingNames,
  currentName,
  onSelect
}: {
  existingNames: string[];
  currentName: string;
  onSelect: (preset: PresetItem) => void;
}) {
  // 候補が選ばれた状態で開いたとき(ホームの追加候補から来たとき)は、そのカテゴリを表示する
  const [category, setCategory] = useState<string>(() => findPreset(currentName)?.category ?? "すべて");
  const [isExpanded, setIsExpanded] = useState(false);
  const activeTabRef = useRef<HTMLButtonElement>(null);

  // 選択中のカテゴリタブが横スクロールの外に隠れないようにする
  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [category]);
  const available = useMemo(() => getUnregisteredPresets(existingNames), [existingNames]);
  const selected = findPreset(currentName);

  // 候補を選んだ直後(商品名=候補名)は絞り込まない。手入力中は入力に合う候補だけ出す。
  const query = selected ? "" : currentName;
  // 手入力中はカテゴリタブを隠し、全カテゴリから探す
  const visible = query
    ? filterPresets(available, query)
    : available.filter((preset) => category === "すべて" || preset.category === category);
  // 「すべて」は長くなるので、最初は一部だけ表示する
  const isCollapsed = !query && category === "すべて" && !isExpanded && visible.length > COLLAPSED_COUNT;
  const shown = isCollapsed ? collapse(visible, selected) : visible;
  const categories = ["すべて", ...presetCategories.filter((name) => available.some((preset) => preset.category === name))];

  if (available.length === 0) return null;

  return (
    <section className="rounded-md border border-leaf/20 bg-mint/60 p-4 md:p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-leaf" aria-hidden="true" />
        <h2 className="text-base font-bold text-ink">よく使う日用品から選ぶ</h2>
      </div>
      <p className="mt-1 text-sm text-ink/60">選ぶと商品名・カテゴリ・単位が入ります。あとから自由に変更できます。</p>

      {query ? null : (
        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="カテゴリ">
          {categories.map((name) => (
            <button
              key={name}
              ref={category === name ? activeTabRef : undefined}
              type="button"
              role="tab"
              aria-selected={category === name}
              onClick={() => setCategory(name)}
              className={`focus-ring shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                category === name ? "bg-leaf text-white" : "bg-white text-ink/65 hover:bg-white/70"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {visible.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {shown.map((preset) => {
            const isSelected = selected?.name === preset.name;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => onSelect(preset)}
                aria-pressed={isSelected}
                className={`focus-ring inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm font-bold ${
                  isSelected ? "border-leaf bg-leaf text-white" : "border-black/10 bg-white text-ink hover:border-leaf/40"
                }`}
              >
                {isSelected ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                {preset.name}
              </button>
            );
          })}
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="focus-ring rounded-md px-3 py-2 text-sm font-bold text-leaf underline underline-offset-2"
            >
              すべて表示（あと{visible.length - COLLAPSED_COUNT}件）
            </button>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink/55">「{currentName}」に合う候補はありません。このまま登録できます。</p>
      )}
    </section>
  );
}
