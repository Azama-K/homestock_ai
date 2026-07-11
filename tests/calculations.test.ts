import { describe, expect, it } from "vitest";
import {
  calculateEstimatedMonthlyUsage,
  calculateNextPurchaseDate,
  determineItemStatus,
  sortHistoriesByDate
} from "@/lib/calculations";
import type { Item, PurchaseHistory } from "@/lib/types";

const baseItem: Item = {
  id: "item-1",
  name: "洗剤",
  category: "洗濯",
  unit: "個",
  usualPrice: 500,
  purchasePlace: "ドラッグストア",
  memo: "",
  currentStock: null,
  useStockManagement: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z"
};

function history(
  id: string,
  purchaseDate: string,
  quantity: number,
  createdAt = `${purchaseDate}T00:00:00.000Z`
): PurchaseHistory {
  return {
    id,
    itemId: "item-1",
    purchaseDate,
    quantity,
    unitPrice: 500,
    totalPrice: quantity * 500,
    purchasePlace: "ドラッグストア",
    memo: "",
    createdAt
  };
}

describe("sortHistoriesByDate", () => {
  it("購入日順に並べ、同日ならcreatedAtで並べる", () => {
    const sorted = sortHistoriesByDate([
      history("3", "2026-03-01", 1),
      history("2", "2026-01-01", 1, "2026-01-01T09:00:00.000Z"),
      history("1", "2026-01-01", 1, "2026-01-01T08:00:00.000Z")
    ]);

    expect(sorted.map((item) => item.id)).toEqual(["1", "2", "3"]);
  });
});

describe("calculateEstimatedMonthlyUsage", () => {
  it("履歴が1件以下なら予測不可としてnullを返す", () => {
    expect(calculateEstimatedMonthlyUsage([])).toBeNull();
    expect(calculateEstimatedMonthlyUsage([history("1", "2026-01-01", 2)])).toBeNull();
  });

  it("前回購入数量を経過月数で割って推定月間使用数を計算する", () => {
    const histories = [
      history("1", "2026-01-01", 2),
      history("2", "2026-03-02", 3)
    ];

    expect(calculateEstimatedMonthlyUsage(histories)).toBe(1);
  });

  it("複数履歴では直近3区間分の平均を使う", () => {
    const histories = [
      history("1", "2026-01-01", 100),
      history("2", "2026-01-31", 3),
      history("3", "2026-03-02", 6),
      history("4", "2026-06-30", 9),
      history("5", "2026-09-28", 1)
    ];

    // 区間ごとの推定:
    // 100 / 1か月 = 100 は直近3区間から外れる
    // 3 / 1か月 = 3
    // 6 / 4か月 = 1.5
    // 9 / 3か月 = 3
    // 平均 = 2.5
    expect(calculateEstimatedMonthlyUsage(histories)).toBe(2.5);
  });

  it("同日購入や不正日付が混ざっても0除算せず、計算可能な区間だけ使う", () => {
    const histories = [
      history("1", "2026-01-01", 2),
      history("2", "2026-01-01", 3, "2026-01-01T09:00:00.000Z"),
      history("3", "invalid-date", 5),
      history("4", "2026-03-02", 4)
    ];

    expect(calculateEstimatedMonthlyUsage(histories)).toBe(1.5);
  });
});

describe("calculateNextPurchaseDate", () => {
  it("最終購入日と最終購入数量、推定月間使用数から次回購入目安日を計算する", () => {
    const histories = [
      history("1", "2026-01-01", 2),
      history("2", "2026-03-02", 2),
      history("3", "2026-06-01", 2)
    ];

    expect(calculateNextPurchaseDate(histories, 1)).toBe("2026-07-31");
  });

  it("推定月間使用数がnullまたは0以下ならnullを返す", () => {
    expect(calculateNextPurchaseDate([history("1", "2026-01-01", 2)], null)).toBeNull();
    expect(calculateNextPurchaseDate([history("1", "2026-01-01", 2)], 0)).toBeNull();
  });
});

describe("determineItemStatus", () => {
  const today = new Date("2026-07-11T00:00:00");

  it("次回購入目安日が14日以上先ならOK", () => {
    expect(determineItemStatus(baseItem, "2026-07-25", today)).toBe("OK");
  });

  it("次回購入目安日まで14日未満ならそろそろ", () => {
    expect(determineItemStatus(baseItem, "2026-07-24", today)).toBe("そろそろ");
  });

  it("次回購入目安日を過ぎていれば購入推奨", () => {
    expect(determineItemStatus(baseItem, "2026-07-10", today)).toBe("購入推奨");
  });

  it("予測日がなければ予測不可", () => {
    expect(determineItemStatus(baseItem, null, today)).toBe("予測不可");
  });

  it("手動在庫管理で現在在庫が0なら購入推奨を優先する", () => {
    expect(
      determineItemStatus(
        {
          ...baseItem,
          currentStock: 0,
          useStockManagement: true
        },
        null,
        today
      )
    ).toBe("購入推奨");
  });
});
