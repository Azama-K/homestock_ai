import { describe, expect, it } from "vitest";
import {
  filterPresets,
  findPreset,
  getUnregisteredPresets,
  isPresetRegistered,
  pickHomeSuggestions,
  presetCategories,
  presetItems
} from "@/lib/presetItems";

describe("presetItems", () => {
  it("候補名は重複せず、カテゴリは定義済みのもの", () => {
    const names = presetItems.map((preset) => preset.name);
    expect(new Set(names).size).toBe(names.length);
    for (const preset of presetItems) expect(presetCategories).toContain(preset.category);
  });

  it("登録済みの商品名に含まれる候補は登録済みとみなす(全角半角・空白の違いは無視)", () => {
    const toilet = findPreset("トイレットペーパー")!;
    expect(isPresetRegistered(toilet, ["トイレットペーパー(12ロール)"])).toBe(true);
    expect(isPresetRegistered(toilet, ["ティッシュ"])).toBe(false);
    const water = findPreset("水")!;
    expect(isPresetRegistered(findPreset("ゴミ袋")!, ["ゴミ袋 45L"])).toBe(true);
    expect(water.unit).toBe("ケース");
  });

  it("未登録の候補だけを返す", () => {
    const presets = getUnregisteredPresets(["食器用洗剤", "シャンプー"]);
    expect(presets.some((preset) => preset.name === "食器用洗剤")).toBe(false);
    expect(presets.some((preset) => preset.name === "シャンプー")).toBe(false);
    expect(presets.length).toBe(presetItems.length - 2);
  });

  it("入力に合わせて商品名・カテゴリで絞り込む", () => {
    expect(filterPresets(presetItems, "").length).toBe(presetItems.length);
    expect(filterPresets(presetItems, "洗剤").map((preset) => preset.name)).toContain("食器用洗剤");
    // カテゴリ名(「洗面・衛生」)には反応しない
    expect(filterPresets(presetItems, "洗").every((preset) => preset.name.includes("洗"))).toBe(true);
    expect(filterPresets(presetItems, "ｼｬﾝﾌﾟｰ").map((preset) => preset.name)).toEqual(["シャンプー"]);
  });

  it("ホームの候補はカテゴリが偏らず、指定件数まで", () => {
    const picked = pickHomeSuggestions([], 8);
    expect(picked).toHaveLength(8);
    expect(new Set(picked.map((preset) => preset.category)).size).toBe(8);
    expect(picked[0].name).toBe("トイレットペーパー");
    expect(pickHomeSuggestions(presetItems.map((preset) => preset.name), 8)).toHaveLength(0);
  });
});
