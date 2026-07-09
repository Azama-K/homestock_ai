# HomeStock AI

家庭内の日用品・消耗品の購入履歴を管理し、次にいつ買うべきかを予測するMVPです。

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

## 主な機能

- 商品登録、編集、削除
- 初回購入履歴の同時登録
- 商品ごとの購入履歴追加
- 購入履歴の編集、削除
- 購入履歴から推定月間使用数を自動計算
- 次回購入目安日とステータス表示
- 購入推奨一覧、買い物リスト
- localStorage保存
- AIおすすめボタンのダミー表示
- サンプルデータ同梱

## データ保存

現時点では `localStorage` に保存しています。保存処理は `lib/storage.ts` に分離しているため、将来的にSupabaseやFirebaseへ移行しやすい構成です。

## 計算ロジック

予測ロジックは `lib/calculations.ts` に分離しています。

- `calculateEstimatedMonthlyUsage`
- `calculateNextPurchaseDate`
- `determineItemStatus`

AIおすすめの仮実装は `lib/recommendations.ts` にあります。
