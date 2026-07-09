import type { Item, Recommendation } from "@/lib/types";

export function getDummyRecommendations(item: Item): Recommendation[] {
  const basePrice = item.usualPrice > 0 ? item.usualPrice : 500;
  return [
    {
      type: "cost_performance",
      title: `${item.name} 大容量・まとめ買い候補`,
      reason: "いつもの購入価格より単価を下げやすい大容量タイプを想定したおすすめです。",
      estimatedPrice: Math.round(basePrice * 1.8)
    },
    {
      type: "high_rating",
      title: `${item.category || "日用品"}で評価の高い定番品`,
      reason: "レビュー評価やリピート率を重視して選ぶ将来API連携の表示イメージです。",
      estimatedPrice: Math.round(basePrice * 1.15)
    },
    {
      type: "similar",
      title: `${item.name}に近い代替品`,
      reason: "購入場所やカテゴリが近く、いつもの使い心地を大きく変えにくい候補です。",
      estimatedPrice: Math.round(basePrice * 0.95)
    }
  ];
}
