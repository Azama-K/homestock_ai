// よく買う日用品の候補。商品登録画面とホームの「追加候補」で使う。
// 価格や購入場所は家庭ごとに違うため持たせず、商品名・カテゴリ・単位だけを入れる。

export type PresetItem = {
  name: string;
  category: string;
  unit: string;
};

export const presetCategories = ["紙用品", "キッチン", "洗濯", "掃除", "バス・トイレ", "洗面・衛生", "日用品", "食品・飲料"] as const;

export const presetItems: PresetItem[] = [
  { name: "トイレットペーパー", category: "紙用品", unit: "パック" },
  { name: "ティッシュペーパー", category: "紙用品", unit: "パック" },
  { name: "キッチンペーパー", category: "紙用品", unit: "パック" },
  { name: "ウェットティッシュ", category: "紙用品", unit: "個" },

  { name: "食器用洗剤", category: "キッチン", unit: "本" },
  { name: "スポンジ", category: "キッチン", unit: "個" },
  { name: "ラップ", category: "キッチン", unit: "本" },
  { name: "アルミホイル", category: "キッチン", unit: "本" },
  { name: "保存袋", category: "キッチン", unit: "箱" },
  { name: "食洗機用洗剤", category: "キッチン", unit: "個" },

  { name: "洗濯洗剤", category: "洗濯", unit: "個" },
  { name: "柔軟剤", category: "洗濯", unit: "個" },
  { name: "漂白剤", category: "洗濯", unit: "本" },

  { name: "ゴミ袋", category: "掃除", unit: "袋" },
  { name: "フローリングシート", category: "掃除", unit: "袋" },
  { name: "住居用洗剤", category: "掃除", unit: "本" },
  { name: "粘着クリーナー", category: "掃除", unit: "個" },

  { name: "シャンプー", category: "バス・トイレ", unit: "個" },
  { name: "コンディショナー", category: "バス・トイレ", unit: "個" },
  { name: "ボディソープ", category: "バス・トイレ", unit: "個" },
  { name: "お風呂用洗剤", category: "バス・トイレ", unit: "本" },
  { name: "トイレ用洗剤", category: "バス・トイレ", unit: "本" },

  { name: "歯磨き粉", category: "洗面・衛生", unit: "本" },
  { name: "歯ブラシ", category: "洗面・衛生", unit: "本" },
  { name: "ハンドソープ", category: "洗面・衛生", unit: "個" },
  { name: "マスク", category: "洗面・衛生", unit: "箱" },
  { name: "綿棒", category: "洗面・衛生", unit: "個" },
  { name: "生理用品", category: "洗面・衛生", unit: "パック" },

  { name: "乾電池", category: "日用品", unit: "パック" },
  { name: "消臭剤", category: "日用品", unit: "個" },
  { name: "虫よけ", category: "日用品", unit: "個" },

  { name: "米", category: "食品・飲料", unit: "袋" },
  { name: "水", category: "食品・飲料", unit: "ケース" },
  { name: "コーヒー", category: "食品・飲料", unit: "袋" },
  { name: "調味料", category: "食品・飲料", unit: "本" }
];

// 全角/半角・空白・大文字小文字の違いを無視して比べるための正規化
function normalize(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

// 登録済みの商品名に候補名が含まれていれば登録済みとみなす
// (例: 「トイレットペーパー(12ロール)」があれば「トイレットペーパー」は出さない)
export function isPresetRegistered(preset: PresetItem, existingNames: string[]): boolean {
  const presetName = normalize(preset.name);
  return existingNames.some((name) => normalize(name).includes(presetName));
}

export function getUnregisteredPresets(existingNames: string[]): PresetItem[] {
  return presetItems.filter((preset) => !isPresetRegistered(preset, existingNames));
}

export function findPreset(name: string): PresetItem | undefined {
  const target = normalize(name);
  return presetItems.find((preset) => normalize(preset.name) === target);
}

// 商品名の入力に合わせて候補を絞り込む(商品名のみで判定)。入力が空なら全件。
export function filterPresets(presets: PresetItem[], query: string): PresetItem[] {
  const target = normalize(query);
  if (!target) return presets;
  return presets.filter((preset) => normalize(preset.name).includes(target));
}

// ホームに出す候補。カテゴリが偏らないよう、各カテゴリの先頭から順番に取る。
export function pickHomeSuggestions(existingNames: string[], limit: number): PresetItem[] {
  const byCategory = presetCategories.map((category) =>
    getUnregisteredPresets(existingNames).filter((preset) => preset.category === category)
  );
  const picked: PresetItem[] = [];
  for (let round = 0; picked.length < limit && byCategory.some((list) => list.length > round); round++) {
    for (const list of byCategory) {
      if (picked.length >= limit) break;
      if (list[round]) picked.push(list[round]);
    }
  }
  return picked;
}
