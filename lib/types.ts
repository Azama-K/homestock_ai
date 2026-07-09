export type Item = {
  id: string;
  name: string;
  category: string;
  unit: string;
  usualPrice: number;
  purchasePlace: string;
  memo: string;
  currentStock: number | null;
  useStockManagement: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseHistory = {
  id: string;
  itemId: string;
  purchaseDate: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  purchasePlace: string;
  memo: string;
  createdAt: string;
};

export type Recommendation = {
  type: "cost_performance" | "high_rating" | "similar";
  title: string;
  reason: string;
  estimatedPrice: number;
};

export type ItemStatus = "OK" | "そろそろ" | "購入推奨" | "予測不可";

export type ItemWithMetrics = Item & {
  histories: PurchaseHistory[];
  lastPurchase: PurchaseHistory | null;
  estimatedMonthlyUsage: number | null;
  nextPurchaseDate: string | null;
  status: ItemStatus;
};

export type AppData = {
  items: Item[];
  purchaseHistories: PurchaseHistory[];
};
