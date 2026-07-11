# Supabase移行準備

## 1. 目的

HomeStock AIの保存先を `localStorage` からSupabaseへ移行するための準備資料です。

現時点ではアプリ本体は `localStorage` のまま動作します。まずはテーブル設計、環境変数、RLS、保存層の差し替え方針を固め、次の実装で安全にSupabaseへ接続できる状態にします。

## 2. 必要なSupabase情報

Supabaseプロジェクト作成後、以下を確認します。

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

これらは `.env.local` とVercelのEnvironment Variablesに設定します。

リポジトリには値を入れません。共有用には `.env.example` だけを置きます。

## 3. テーブル設計

将来の家族共有まで見据え、最初から世帯単位でデータを持てる構成にします。

### `profiles`

Supabase Authのユーザーに対応するプロフィールです。

| カラム | 型 | 説明 |
| --- | --- | --- |
| id | uuid | `auth.users.id` を参照 |
| display_name | text | 表示名 |
| created_at | timestamptz | 作成日時 |
| updated_at | timestamptz | 更新日時 |

### `households`

家、世帯、共有グループを表します。

| カラム | 型 | 説明 |
| --- | --- | --- |
| id | uuid | 世帯ID |
| name | text | 世帯名 |
| owner_id | uuid | 所有者ユーザーID |
| created_at | timestamptz | 作成日時 |
| updated_at | timestamptz | 更新日時 |

### `household_members`

世帯とユーザーの参加関係です。

| カラム | 型 | 説明 |
| --- | --- | --- |
| household_id | uuid | 世帯ID |
| user_id | uuid | ユーザーID |
| role | text | `owner` または `member` |
| created_at | timestamptz | 作成日時 |

### `items`

商品情報です。

| カラム | 型 | 説明 |
| --- | --- | --- |
| id | uuid | 商品ID |
| household_id | uuid | 所属世帯ID |
| name | text | 商品名 |
| category | text | カテゴリ |
| unit | text | 単位 |
| usual_price | numeric | 通常価格 |
| purchase_place | text | よく買う場所 |
| memo | text | メモ |
| current_stock | numeric nullable | 現在在庫 |
| use_stock_management | boolean | 在庫数を手動管理するか |
| created_at | timestamptz | 作成日時 |
| updated_at | timestamptz | 更新日時 |

### `purchase_histories`

購入履歴です。

| カラム | 型 | 説明 |
| --- | --- | --- |
| id | uuid | 購入履歴ID |
| item_id | uuid | 商品ID |
| household_id | uuid | 所属世帯ID |
| purchase_date | date | 購入日 |
| quantity | numeric | 購入数量 |
| unit_price | numeric | 単価 |
| total_price | numeric | 合計金額 |
| purchase_place | text | 購入場所 |
| memo | text | メモ |
| created_at | timestamptz | 作成日時 |

## 4. SQL

Supabase SQL Editorで以下のファイルを実行します。

```text
docs/supabase-schema.sql
```

このSQLには以下が含まれます。

- テーブル作成
- インデックス
- `updated_at` 自動更新トリガー
- Row Level Security有効化
- 世帯メンバーだけが読み書きできるRLSポリシー

## 5. RLS方針

データは `household_id` を基準に保護します。

- householdに参加しているユーザーだけが商品と購入履歴を読める
- householdに参加しているユーザーだけが商品と購入履歴を作成、更新、削除できる
- profileは本人だけが読める、更新できる

## 6. アプリ側移行方針

現在の保存処理は `lib/storage.ts` に集約されています。

次の実装では、保存層を以下のように分けます。

```text
lib/storage.ts              localStorage版
lib/storageRepository.ts    保存層インターフェース
lib/supabaseClient.ts       Supabase client
lib/supabaseStorage.ts      Supabase版
```

画面側はできるだけ `useAppData` から直接保存先を意識しない構造にします。

## 7. 段階移行

### Phase 1: 準備

- `.env.example` 追加
- SQL追加
- テーブル設計を資料へ追記
- 計算ロジックのユニットテスト追加

### Phase 2: 接続

- `@supabase/supabase-js` 追加
- `lib/supabaseClient.ts` 追加
- Vercelに環境変数設定
- ローカル `.env.local` に環境変数設定

### Phase 3: 認証

- Supabase Auth導入
- ログイン、ログアウト画面追加
- 初回ログイン時にprofileとhouseholdを作成

### Phase 4: データ移行

- localStorageデータをSupabaseへ移す「移行ボタン」を追加
- 移行後はSupabaseを正とする

### Phase 5: 家族共有

- householdメンバー招待
- role管理
- 共有買い物リスト

## 8. 次の実装で必要な情報

次にSupabase接続へ進むには、以下が必要です。

- Supabase Project URL
- Supabase anon key
- Authをすぐ入れるか、先にテーブルだけ接続するかの方針

おすすめは、Authを先に入れることです。理由は、RLSを有効にした状態で安全にデータを扱えるためです。
