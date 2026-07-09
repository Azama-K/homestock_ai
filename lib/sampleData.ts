import type { AppData } from "@/lib/types";

const now = new Date().toISOString();

export const sampleData: AppData = {
  items: [
    {
      id: "item-laundry-detergent",
      name: "洗濯洗剤",
      category: "洗濯",
      unit: "個",
      usualPrice: 498,
      purchasePlace: "ドラッグストア",
      memo: "詰め替え用。セール時に買うことが多い。",
      currentStock: 1,
      useStockManagement: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "item-toilet-paper",
      name: "トイレットペーパー",
      category: "紙用品",
      unit: "パック",
      usualPrice: 598,
      purchasePlace: "スーパー",
      memo: "12ロール入り。",
      currentStock: null,
      useStockManagement: false,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "item-dish-soap",
      name: "食器用洗剤",
      category: "キッチン",
      unit: "本",
      usualPrice: 238,
      purchasePlace: "ネットスーパー",
      memo: "香り控えめのもの。",
      currentStock: 0,
      useStockManagement: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "item-trash-bag",
      name: "ゴミ袋 45L",
      category: "掃除",
      unit: "袋",
      usualPrice: 398,
      purchasePlace: "ホームセンター",
      memo: "半透明タイプ。",
      currentStock: null,
      useStockManagement: false,
      createdAt: now,
      updatedAt: now
    }
  ],
  purchaseHistories: [
    {
      id: "history-laundry-1",
      itemId: "item-laundry-detergent",
      purchaseDate: "2026-01-01",
      quantity: 2,
      unitPrice: 498,
      totalPrice: 996,
      purchasePlace: "ドラッグストア",
      memo: "",
      createdAt: now
    },
    {
      id: "history-laundry-2",
      itemId: "item-laundry-detergent",
      purchaseDate: "2026-03-01",
      quantity: 3,
      unitPrice: 458,
      totalPrice: 1374,
      purchasePlace: "ドラッグストア",
      memo: "セール",
      createdAt: now
    },
    {
      id: "history-laundry-3",
      itemId: "item-laundry-detergent",
      purchaseDate: "2026-06-01",
      quantity: 2,
      unitPrice: 498,
      totalPrice: 996,
      purchasePlace: "ドラッグストア",
      memo: "",
      createdAt: now
    },
    {
      id: "history-toilet-1",
      itemId: "item-toilet-paper",
      purchaseDate: "2026-04-12",
      quantity: 1,
      unitPrice: 598,
      totalPrice: 598,
      purchasePlace: "スーパー",
      memo: "",
      createdAt: now
    },
    {
      id: "history-toilet-2",
      itemId: "item-toilet-paper",
      purchaseDate: "2026-05-26",
      quantity: 1,
      unitPrice: 598,
      totalPrice: 598,
      purchasePlace: "スーパー",
      memo: "",
      createdAt: now
    },
    {
      id: "history-dish-1",
      itemId: "item-dish-soap",
      purchaseDate: "2026-05-10",
      quantity: 1,
      unitPrice: 238,
      totalPrice: 238,
      purchasePlace: "ネットスーパー",
      memo: "",
      createdAt: now
    },
    {
      id: "history-trash-1",
      itemId: "item-trash-bag",
      purchaseDate: "2026-06-18",
      quantity: 1,
      unitPrice: 398,
      totalPrice: 398,
      purchasePlace: "ホームセンター",
      memo: "",
      createdAt: now
    }
  ]
};
