# HomeStock AI ロードマップと次の作業

## 1. おすすめ実装順

### 1. Vercel URLをREADMEへ追記

状態: 完了

公開URL:

```text
https://homestock-ai-psi.vercel.app/
```

スマホ向け資料ページ:

```text
https://homestock-ai-psi.vercel.app/docs
```

完了理由:

- アプリを他の人に共有しやすくなる
- スマホからすぐ確認できる
- 「どこで見られるか」をリポジトリ上で説明できる

実施済み:

- VercelのProduction URLを確認
- READMEに「公開URL」セクションを追加
- `/docs` でスマホ向け資料ページを表示
- GitHubへpush

### 2. Supabase保存への移行準備

状態: 準備中

理由:

- 現在はlocalStorageなので、PCとスマホでデータ共有できない
- 家族共有、ログイン、バックアップの土台になる
- 今後の機能の多くがクラウドDBを前提にしやすい

作業内容:

- Supabaseプロジェクト作成: 完了
- テーブル設計: 完了
- SQL作成: 完了
- 環境変数設計: 完了
- `lib/storage.ts` を差し替えやすいインターフェースへ整理: 準備完了
- まずは既存localStorage版を壊さず、保存層だけ段階移行する

### 3. 計算ロジックのユニットテスト

状態: 完了

理由:

- このアプリの価値は予測ロジックにある
- Supabase移行や画面改修時に計算が壊れていないか確認できる

対象:

- `calculateEstimatedMonthlyUsage`
- `calculateNextPurchaseDate`
- `determineItemStatus`
- 不正日付、同日購入、履歴1件以下、在庫0のケース

実施済み:

- Vitest導入
- `tests/calculations.test.ts` 追加
- `npm test` で実行

### 4. PWA対応

優先度: 中

理由:

- スマホのホーム画面からアプリのように開ける
- 家庭用アプリとして利用頻度が上がる

作業内容:

- manifest追加
- アイコン追加
- Service Worker検討
- ホーム画面追加確認

### 5. 通知機能

優先度: 中

理由:

- 「そろそろ買う」を受動的に気づける
- ただしPWAやユーザー設定が先に必要

通知例:

- 次回購入目安日の7日前
- 購入推奨になった日

### 6. OpenAI APIによる代替品提案

優先度: 中

理由:

- HomeStock AIらしさが出る
- ただし商品検索APIや価格情報がないと提案精度は限定的

段階:

1. 商品名、カテゴリ、通常価格、購入場所から代替品の考え方を提案
2. Amazon、楽天などの商品検索APIと連携
3. コスパ重視、評価重視、類似品を実データで表示

### 7. 家族共有

優先度: 中

理由:

- 家庭用アプリとして価値が高い
- Supabase Authと世帯テーブルが必要

必要な概念:

- household
- household_members
- role

### 8. バーコード検索

優先度: 低から中

理由:

- 登録体験は良くなる
- ただし商品DBや外部APIが必要

### 9. レシート読み取り

優先度: 低から中

理由:

- 購入履歴入力が楽になる
- 画像認識、OCR、確認UIが必要で実装量が大きい

### 10. 価格比較

優先度: 低から中

理由:

- AIおすすめと相性が良い
- 外部API依存が大きい

### 11. 賞味期限管理

優先度: 低

理由:

- 日用品、消耗品の購入ペース管理とは少し別軸
- 食品カテゴリを強化する段階で検討

## 2. 次にやるべきこと

### A. Vercel URLと資料ページの確認

以下をスマホで開き、アプリと資料ページが表示できることを確認します。

```text
https://homestock-ai-psi.vercel.app/
https://homestock-ai-psi.vercel.app/docs
```

資料ページは以下の個別URLでも開けます。

```text
https://homestock-ai-psi.vercel.app/docs/overview-design
https://homestock-ai-psi.vercel.app/docs/detailed-design
https://homestock-ai-psi.vercel.app/docs/roadmap-and-next-steps
https://homestock-ai-psi.vercel.app/docs/technology-explainer
```

### B. Supabase保存への移行準備

完了したこと:

1. Supabaseで新規プロジェクトを作成
2. `.env.example` を追加
3. `docs/supabase-schema.sql` を追加
4. `docs/supabase-migration-plan.md` を追加
5. `lib/storageRepository.ts` を追加
6. 計算ロジックのユニットテストを追加

次にやること:

1. Supabase SQL Editorで `docs/supabase-schema.sql` を実行
2. Project URLとanon keyを確認
3. ローカル `.env.local` に環境変数を設定
4. VercelのEnvironment Variablesにも同じ環境変数を設定
5. Supabase Authを入れるか、先に保存層だけ接続するか決める

想定環境変数:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

次に設計するテーブル:

```sql
profiles
households
household_members
items
purchase_histories
```

SQLファイル:

```text
docs/supabase-schema.sql
```

最初の実装方針:

- `lib/storage.ts` をいきなり消さない
- `localStorage`版とSupabase版を切り替えられるようにする
- データ取得、作成、更新、削除の関数名はなるべく維持する
- 認証を入れるまでは、移行設計だけ先に固める

### C. GitHub/Vercel運用

日常の作業:

```bash
git status
git add .
git commit -m "変更内容"
git push
```

VercelはGitHubの `main` ブランチへのpushを検知して自動デプロイします。

### D. 現時点の注意点

- localStorage保存なので端末ごとにデータが別
- Vercelで公開しても、データはクラウド共有されない
- 本格運用前にSupabase/Firebase移行を検討する
- AIおすすめはまだダミー
