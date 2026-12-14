# Supabase移行

## 1. 目的

HomeStock AIの保存先を `localStorage`(端末ごと)からSupabase(クラウド)へ移し、ログインすればスマホとPCで同じデータを使えるようにします。

## 2. 現在の状態

アプリ側の実装は完了しています。

- 環境変数 `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` が設定されていれば、Supabase保存＋ログイン必須で動作します
- 設定されていなければ、これまでどおりlocalStorage保存で動作します(ログイン不要)

そのため、コードを先に公開しても、Vercelに環境変数を入れるまでは今までと同じ動きです。

## 3. 本番で使い始める手順

### 手順1: SQLを実行

Supabaseのダッシュボードで「SQL Editor」を開き、`docs/supabase-schema.sql` の中身をすべて貼り付けて実行します。

- 何度実行しても問題ない作りです
- 以前のSQLを実行済みでも、上から実行し直してください(セキュリティ修正が入っています。下の「6. 以前のSQLからの変更点」参照)

### 手順2: 認証の設定

「Authentication」→「URL Configuration」:

- Site URL: `https://homestock-ai-psi.vercel.app`
- Redirect URLs: `https://homestock-ai-psi.vercel.app/**`(ローカルで試す場合は `http://localhost:3000/**` も)

「Authentication」→「Sign In / Providers」→「Email」:

- Email を有効にする(初期状態で有効)
- 「Confirm email」: **オンを推奨**。オンだとアカウント作成時に確認メールが届きます
  - オフにすると、他人が「アカウント作成」を試すことで、そのメールアドレスが登録済みかどうかを見分けられてしまいます(新規ならすぐログインでき、登録済みなら確認メールの案内になるため)
- 「Minimum password length」: 8 以上(アプリ側も8文字以上を求めています)

補足: Supabase標準のメール送信は1時間あたりの送信数がかなり少なく制限されています。確認メールやパスワード再設定メールが届かない場合は、しばらく待ってください。本格的に使う場合は「Authentication」→「Emails」→「SMTP Settings」で独自のメール送信サービスを設定します。

### 手順3: 環境変数を設定

Supabaseの「Project Settings」→「API」(または「API Keys」)で以下を確認します。

- Project URL
- anon / public キー(`service_role` キーは絶対に使わないでください)

Vercelの「Settings」→「Environment Variables」に追加します(Production・Preview両方)。

```text
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=(anonキー)
```

追加後、Vercelで再デプロイ(Deployments →最新の「Redeploy」)すると反映されます。`NEXT_PUBLIC_` の値はビルド時に埋め込まれるため、再デプロイが必要です。

ローカルで試す場合は、同じ内容を `.env.local` に書いて `npm run dev` します。

### 手順4: 動作確認

1. 公開URLを開くとログイン画面が出る
2. 「はじめての方：アカウントを作成」から作成してログイン
3. 以前この端末で登録した商品があれば「アカウントに移す」の案内が出るので、移す
4. 別の端末(PCなど)で同じアカウントでログインし、同じ商品が見えることを確認

## 4. 仕組み

### ログイン

- メールアドレス＋パスワード方式です
- メールのリンクでログインする方式は、iPhoneのホーム画面アプリとSafariでログイン状態が分かれてしまうため採用していません
- パスワードを忘れた場合は、ログイン画面の「パスワードを忘れた場合」から再設定メールを送れます

### 世帯(household)

- ログイン直後に `ensure_household()` を呼び、世帯が無ければ「わが家」を自動作成します
- データは世帯単位で保存されるため、将来の家族共有にそのまま使えます

### 端末内データの移行

- Supabase導入前に端末(localStorage)へ登録したデータがあると、ログイン後に「アカウントに移す」の案内が出ます
- 移すと、IDをUUIDに振り直してアップロードします。元データは `homestock-ai:data:v1:migrated-backup` に控えとして残ります
- 「今はしない」を選ぶと、次にアプリを開いたときにまた案内されます

### オフライン

- 最後に読み込めたデータを端末に控え、通信できないときはそれを表示します(画面上部に案内が出ます)
- オフライン中は保存できません。通信が戻ると自動で読み直します
- ログアウトすると控えも削除します

### 他の端末の変更の反映

アプリの画面に戻ったとき(タブ切り替え・アプリ切り替え)と、通信が戻ったときに読み直します。リアルタイム同期ではありません。

## 4. テーブル設計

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

## 5. SQL

`docs/supabase-schema.sql` には以下が含まれます。

- テーブル作成
- インデックス
- `updated_at` 自動更新トリガー
- Row Level Security有効化
- 世帯メンバーだけが読み書きできるRLSポリシー
- ログイン直後に世帯を用意する `ensure_household()` 関数

## 6. 以前のSQLからの変更点

- 削除: `household_members` の「Users can add themselves as owner member」ポリシー
  - 以前のポリシーでは、ログインしたユーザーなら誰でも、他人の世帯IDを指定して自分をメンバーに追加できてしまいました
  - 世帯とメンバーの作成は `ensure_household()` だけが行います
- 追加: 購入履歴の `household_id` が、商品の `household_id` と必ず一致する制約
  - 他の世帯の商品に購入履歴を付けられないようにするためです
- 追加: `ensure_household()` 関数(ログイン済みユーザーのみ実行可)

## 7. RLS方針

データは `household_id` を基準に保護します。

- householdに参加しているユーザーだけが商品と購入履歴を読める
- householdに参加しているユーザーだけが商品と購入履歴を作成、更新、削除できる
- profileは本人だけが読める、更新できる
- 世帯の作成とメンバー登録は `ensure_household()` 経由のみ

以下を、実際のSupabaseと同じ認証サーバー(GoTrue)・API(PostgREST)とsupabase-jsで確認済みです。

- 他のユーザーの商品・購入履歴は読めない、作れない、更新・削除できない
- 他の世帯に自分を追加できない
- 他の世帯の商品に購入履歴を付けられない
- 未ログインでは何も読めず、`ensure_household()` も呼べない

## 8. アプリ側の構成

```text
lib/storageRepository.ts    保存層インターフェース
lib/supabaseStorage.ts      Supabase版(行の変換、世帯取得、旧データの取り込み)
lib/storage.ts              localStorage版、オフライン用の控え
lib/appData.ts              保存先に依存しないデータ更新関数
lib/supabaseClient.ts       Supabaseクライアント(環境変数が無ければ使わない)
components/AppDataProvider.tsx  ログイン状態・データ・保存操作の管理
components/AuthScreen.tsx       ログイン、アカウント作成、パスワード再設定
```

画面側は `useAppData()` の `actions` だけを使い、保存先を意識しません。

## 9. 段階移行

- Phase 1: 準備(テーブル設計、SQL、テスト): 完了
- Phase 2: 接続(supabase-js、クライアント): 完了。Vercelの環境変数設定は手順3
- Phase 3: 認証(ログイン、ログアウト、初回ログイン時に世帯作成): 完了
- Phase 4: データ移行(端末内データをアカウントへ移す): 完了
- Phase 5: 家族共有(メンバー招待、role管理、共有買い物リスト): 未着手

## 10. セキュリティ

### アプリ側で行っていること

- Content-Security-Policy: `proxy.ts` でページごとにnonceを作り、Next.js自身のスクリプト以外は実行させない。通信先は自サイトとSupabaseのみ(`lib/contentSecurityPolicy.ts`)
  - nonceはリクエストごとに変える必要があるため、全ページを毎回サーバーで生成しています(静的生成ではありません)
- その他のヘッダー(`next.config.mjs`): `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`、`Cross-Origin-Opener-Policy`、`Strict-Transport-Security`
- アカウント作成・パスワード再設定の文言は、メールアドレスが登録済みかどうかで変えない
- ログアウト時は、端末内の控えデータ・移行済み旧データの控え・ログイン情報を削除する(オフラインでも確実に消える方式)
- Service Workerが保存するのは画面の枠(HTML・JS)だけで、商品名などのデータは含まない
- 資料ページのMarkdownは文字として表示し、HTMLとしては解釈しない。読むファイルは一覧に登録したものだけ

### Supabase / Vercel / GitHub 側で設定すること

- Supabase: Confirm email オン、パスワード最小8文字、アカウントの二段階認証
- Vercel: アカウントの二段階認証。環境変数に `service_role` キーを入れない
- GitHub: アカウントの二段階認証。「Keep my email addresses private」と「Block command line pushes that expose my email」をオン

## 11. 残りの作業

- 本番のSupabaseでSQL実行、認証設定、Vercelの環境変数設定(手順1〜3)
- 家族共有(Phase 5)
