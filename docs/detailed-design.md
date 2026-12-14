# HomeStock AI 詳細設計書

## 1. 技術構成

| 分類 | 採用技術 | 役割 |
| --- | --- | --- |
| フレームワーク | Next.js | 画面ルーティング、ビルド、Reactアプリ実行 |
| 言語 | TypeScript | 型安全な実装 |
| UI | React | コンポーネントベースの画面実装 |
| スタイル | Tailwind CSS | ユーティリティクラスによるCSS実装 |
| アイコン | lucide-react | ナビゲーションや操作ボタンのアイコン |
| 保存 | Supabase (PostgreSQL + Auth) | ログイン、複数端末同期、家族共有の土台 |
| 保存(予備) | localStorage | Supabase未設定時の保存先、オフライン閲覧用の控え |
| デプロイ | Vercel | Next.jsアプリのホスティング |

## 2. ディレクトリ構成

```text
proxy.ts            ページごとのCSP(nonce)
app/
  layout.tsx
  page.tsx
  globals.css
  items/
    page.tsx
    new/page.tsx
    [id]/page.tsx
    [id]/edit/page.tsx
  recommendations/page.tsx
  shopping-list/page.tsx
components/
  AccountMenu.tsx
  AppDataProvider.tsx
  AuthScreen.tsx
  EmptyState.tsx
  ItemForm.tsx
  ItemTable.tsx
  PageHeader.tsx
  PresetPicker.tsx
  StatusBadge.tsx
  useAppData.ts
lib/
  appData.ts
  calculations.ts
  presetItems.ts
  recommendations.ts
  storage.ts
  storageRepository.ts
  supabaseClient.ts
  supabaseStorage.ts
  types.ts
docs/
  overview-design.md
  detailed-design.md
  roadmap-and-next-steps.md
  supabase-migration-plan.md
  supabase-schema.sql
```

## 3. ルーティング設計

Next.js App Routerを使用します。

| パス | ファイル | 種別 |
| --- | --- | --- |
| `/` | `app/page.tsx` | ホーム |
| `/items` | `app/items/page.tsx` | 商品一覧 |
| `/items/new` | `app/items/new/page.tsx` | 商品登録 |
| `/items/[id]` | `app/items/[id]/page.tsx` | 商品詳細 |
| `/items/[id]/edit` | `app/items/[id]/edit/page.tsx` | 商品編集 |
| `/recommendations` | `app/recommendations/page.tsx` | 購入推奨一覧 |
| `/shopping-list` | `app/shopping-list/page.tsx` | 買い物リスト |

## 4. コンポーネント設計

### `ItemForm`

商品登録、商品編集、購入履歴追加、購入履歴編集で使用します。

主な責務:

- 商品フォームの入力状態管理
- 初回購入履歴の入力
- 購入履歴の追加、編集
- 数値入力の変換
- 購入日バリデーション

### `ItemTable`

商品一覧のテーブル表示を担当します。

主な責務:

- 商品名、カテゴリ、最終購入日、推定月間使用数、次回購入目安日、ステータスを表示
- 詳細、編集、削除への導線を表示
- スマホでは縦積み、PCでは表形式に近い表示

### `StatusBadge`

商品のステータスを色付きバッジとして表示します。

### `PageHeader`

各画面のタイトル、説明、操作ボタンを統一的に表示します。

### `EmptyState`

データがない場合の案内を表示します。

### `useAppData`

`AppDataProvider` が読み込んだデータに、計算結果(メトリクス)を付けて返します。保存は `actions` 経由で行います。

主な責務:

- 商品データと購入履歴の結合
- 読み込み状態の提供
- 保存操作(`actions.saveItem` など)の提供

### `PresetPicker`

商品登録画面の「よく使う日用品から選ぶ」です。候補は `lib/presetItems.ts` に定義しています(商品名・カテゴリ・単位のみ。価格は家庭ごとに違うため持たない)。

- 候補を選ぶと商品名・カテゴリ・単位がフォームに入る
- カテゴリのタブで絞り込み。「すべて」は最初の12件だけ表示し、「すべて表示」で全件
- 商品名を手入力すると、入力に合う候補だけを表示
- 登録済みの商品は候補から外す(登録済みの商品名に候補名が含まれていれば登録済みとみなす。例:「トイレットペーパー(12ロール)」)

ホームの「追加候補」は、未登録の候補をカテゴリが偏らないよう8件表示し、タップすると `/items/new?preset=商品名` で登録画面を開きます。

### `AppDataProvider` / `AppContentGate`

`app/layout.tsx` で全体を包み、ログイン状態とデータを管理します。

- Supabase設定時: 未ログインならログイン画面(`AuthScreen`)を表示し、ログイン後に世帯を取得してデータを読み込む
- Supabase未設定時: localStorage版で動作する(ログイン不要)
- 画面に戻ったとき・通信が戻ったときに読み直し、別端末での変更を反映する
- 読み込みに失敗した場合は、最後に読み込めたデータ(端末内の控え)を表示し、保存を止める
- 端末内に旧localStorageデータがあれば、アカウントへの移行を案内する

## 5. 型定義

型定義は `lib/types.ts` に集約しています。

### `Item`

```ts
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
```

### `PurchaseHistory`

```ts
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
```

### `ItemWithMetrics`

商品に計算結果を付与した画面表示用データです。

- histories
- lastPurchase
- estimatedMonthlyUsage
- nextPurchaseDate
- status

## 6. 保存設計

保存先は `lib/storageRepository.ts` のインターフェースで切り替えます。

| ファイル | 役割 |
| --- | --- |
| `lib/supabaseStorage.ts` | Supabase版(通常はこちら) |
| `lib/storage.ts` | localStorage版、オフライン用の控え、旧データの移行補助 |
| `lib/appData.ts` | 保存先に依存しないデータ更新関数、ID生成、計算結果の付与 |
| `lib/supabaseClient.ts` | Supabaseクライアント。環境変数が無ければlocalStorage版を使う |

各操作は保存に成功してから画面のデータを更新します。失敗したらメッセージを出し、画面は変更しません。

### localStorageキー

| キー | 用途 |
| --- | --- |
| `homestock-ai:data:v1` | localStorage版のデータ(Supabase導入前のデータ) |
| `homestock-ai:data:v1:migrated-backup` | アカウントへ移行済みの旧データの控え |
| `homestock-ai:cloud-snapshot:<ユーザーID>` | 最後に読み込めたクラウドデータ(オフライン閲覧用。ログアウトで削除) |

### 保存データ形式

```ts
type AppData = {
  items: Item[];
  purchaseHistories: PurchaseHistory[];
};
```

### 主な関数

| 関数 | 役割 |
| --- | --- |
| `loadAppData` | データを読み込み |
| `saveItem` | 商品を追加または更新(新規時は初回購入履歴も登録) |
| `deleteItem` | 商品と紐づく購入履歴を削除 |
| `addPurchaseHistory` | 購入履歴を追加 |
| `updatePurchaseHistory` | 購入履歴を更新 |
| `deletePurchaseHistory` | 購入履歴を削除 |
| `enrichItems` | 商品に計算結果を付与(`lib/appData.ts`) |
| `createId` | UUID v4を生成(Supabaseのuuidカラムにそのまま入る形式) |

## 7. 計算設計

計算処理は `lib/calculations.ts` に分離しています。

### 購入履歴の並び替え

`sortHistoriesByDate` で購入日順に並び替えます。同じ購入日の場合は `createdAt` で補助的に並び替えます。不正日付が混ざっても例外にならないようにしています。

### 推定月間使用数

関数: `calculateEstimatedMonthlyUsage`

手順:

1. 購入履歴を購入日順に並べる
2. 前回購入日から今回購入日までの日数を計算
3. 経過月数を `経過日数 ÷ 30` で計算
4. `前回購入数量 ÷ 経過月数` で月間使用数を計算
5. 直近3区間分の平均を使う

購入履歴が1件以下の場合、または計算できない場合は `null` を返します。

### 次回購入目安日

関数: `calculateNextPurchaseDate`

手順:

1. 最終購入履歴を取得
2. `最終購入数量 ÷ 推定月間使用数` で何か月分かを計算
3. 月数を30日換算
4. 最終購入日に加算

計算できない場合は `null` を返します。

### ステータス判定

関数: `determineItemStatus`

判定順:

1. 手動在庫管理が有効で `currentStock === 0` の場合は `購入推奨`
2. 次回購入目安日がない場合は `予測不可`
3. 次回購入目安日を過ぎている場合は `購入推奨`
4. 14日未満の場合は `そろそろ`
5. それ以外は `OK`

## 8. AIおすすめ設計

現在は `lib/recommendations.ts` の `getDummyRecommendations` がダミーデータを返します。

将来OpenAI APIへ接続する場合も、画面側はこの関数を呼ぶ構造を維持し、関数内部をAPI呼び出しに置き換える方針です。

想定カテゴリ:

- コスパ重視
- 評価重視
- いつもの商品に近い代替品

## 9. UI/UX設計

### 方針

- スマホで使いやすい縦積みレイアウト
- 下部ナビゲーションで主要画面へ移動
- 購入推奨、そろそろを色で目立たせる
- 在庫数は任意入力
- 使用量入力画面は作らない

### 色の意味

| 色 | 用途 |
| --- | --- |
| 緑系 | OK、通常操作、安心感 |
| 赤系 | 購入推奨、削除 |
| 黄系 | そろそろ |
| 白/紙色 | 背景、カード |

## 10. エラー・防御設計

- 不正な日付は計算対象から外す
- 0除算を避ける
- 購入数量が0以下の場合は登録しない
- localStorageのJSONが壊れている場合は上書きせず、空の状態で表示する
- データ読み込み前はローディング表示にする

## 11. Supabase設計

設定手順やRLSの方針は [Supabase移行](supabase-migration-plan.md) を参照してください。

テーブル:

- `profiles`
- `households`
- `household_members`
- `items`
- `purchase_histories`

### テーブル概要

| テーブル | 目的 |
| --- | --- |
| `profiles` | Supabase Authユーザーの表示情報 |
| `households` | 家、世帯、共有グループ |
| `household_members` | 世帯とユーザーの参加関係 |
| `items` | 商品情報 |
| `purchase_histories` | 購入履歴 |

### 主なリレーション

- `profiles.id` は `auth.users.id` を参照
- `households.owner_id` は `auth.users.id` を参照
- `household_members.household_id` は `households.id` を参照
- `household_members.user_id` は `auth.users.id` を参照
- `items.household_id` は `households.id` を参照
- `purchase_histories.item_id` は `items.id` を参照
- `purchase_histories.household_id` は `households.id` を参照

### RLS方針

Row Level Securityを有効にし、`household_members` に参加しているユーザーだけが、その世帯の商品と購入履歴を読み書きできます。

### SQL

Supabase SQL Editorで以下を実行します。

```text
docs/supabase-schema.sql
```

詳細は [Supabase移行](supabase-migration-plan.md) を参照します。

最初の移行では、認証なしで1ユーザー固定にするより、Supabase Authを使ってユーザー別保存へ進む方が後戻りが少ないです。

## 12. Vercel運用

GitHubの `main` ブランチへpushすると、Vercelが自動ビルド、デプロイします。

環境変数が必要になった場合は、Vercel Project SettingsのEnvironment Variablesで設定します。

現時点では外部APIを使っていないため、環境変数は不要です。
