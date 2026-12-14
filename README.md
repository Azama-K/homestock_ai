# HomeStock AI

家庭内の日用品・消耗品の購入履歴を管理し、次にいつ買うべきかを予測するMVPです。

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

## 公開URL

Vercelで公開しています。

https://homestock-ai-psi.vercel.app/

スマホで設計書や技術説明書を読む場合は、以下を開いてください。

https://homestock-ai-psi.vercel.app/docs

## スマホで確認する

PCとスマホを同じWi-Fiに接続した状態で、開発サーバーを起動します。

```bash
npm run dev
```

この環境ではPCのローカルIPは `192.168.3.14` です。スマホのブラウザで以下を開くと確認できます。

```text
http://192.168.3.14:3000
```

IPが変わった場合は、Macで以下を実行して `inet` の値を確認してください。

```bash
ifconfig
```

外出先からも見たい場合は、GitHubにpushしてVercelへ接続するのが最短です。Cloudflareを使う場合は、常設公開ならCloudflare Pages、一時的な実機確認ならCloudflare Tunnelが候補です。

## Git管理

このプロジェクトはgit管理済みです。

```bash
git status
git log --oneline
```

GitHubに公開する場合は、GitHubで空のリポジトリを作成してから以下を実行してください。

```bash
git remote add origin <GitHub repository URL>
git push -u origin main
```

## 主な機能

- 商品登録、編集、削除
- よく買う日用品の候補表示(ホームの「追加候補」、登録画面の「よく使う日用品から選ぶ」)
- 初回購入履歴の同時登録
- 商品ごとの購入履歴追加
- 購入履歴の編集、削除
- 購入履歴から推定月間使用数を自動計算
- 次回購入目安日とステータス表示
- 購入推奨一覧、買い物リスト
- Supabase保存(ログインして複数端末で同じデータを利用)
- 端末内の旧データをアカウントへ移す機能
- AIおすすめボタンのダミー表示
- PWA対応（ホーム画面に追加、オフライン表示）

## ドキュメント

- [概要設計書](docs/overview-design.md)
- [詳細設計書](docs/detailed-design.md)
- [ロードマップと次の作業](docs/roadmap-and-next-steps.md)
- [Supabase移行](docs/supabase-migration-plan.md)

資料ページはアプリのメニューには表示していません。ブラウザで https://homestock-ai-psi.vercel.app/docs （または `/doc`）を直接開いて確認してください。

## PWA（ホーム画面に追加）

スマホで公開URLを開き、iPhoneはSafariの共有ボタン →「ホーム画面に追加」、AndroidはChromeのメニュー →「ホーム画面に追加」でアプリのように使えます。

- manifest: `app/manifest.ts`
- アイコン: `public/icons/`
- Service Worker: `public/sw.js`（`npm run build && npm start` の本番モードでのみ登録されます。`npm run dev` では無効）

## セキュリティ

- CSP などのセキュリティヘッダーは `proxy.ts`(ページごとのnonce)と `next.config.mjs` で付けています
- 本番で必要な Supabase・Vercel・GitHub 側の設定は [Supabase移行](docs/supabase-migration-plan.md) の「10. セキュリティ」を参照してください

## データ保存

Supabase(クラウド)に保存します。ログインすると、スマホとPCで同じデータを使えます。

- 環境変数 `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` があればSupabase保存(ログイン必須)
- 無ければlocalStorage保存(ログイン不要。ローカル開発向け)

ローカルでSupabaseにつなぐ場合は、`.env.example` を `.env.local` にコピーして値を入れてください。

本番で使い始める手順(SQL実行、認証設定、Vercelの環境変数)は [Supabase移行](docs/supabase-migration-plan.md) の「3. 本番で使い始める手順」を参照してください。

## 計算ロジック

予測ロジックは `lib/calculations.ts` に分離しています。

- `calculateEstimatedMonthlyUsage`
- `calculateNextPurchaseDate`
- `determineItemStatus`

AIおすすめの仮実装は `lib/recommendations.ts` にあります。
