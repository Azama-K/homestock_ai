# HomeStock AI 技術説明書

この文書は、HomeStock AIで使っている技術を説明するためのメモです。Git管理対象ではありません。

## 1. このアプリを一言で説明すると

HomeStock AIは、Next.jsとReactで作ったWebアプリです。家庭の日用品の購入履歴をブラウザ内に保存し、その履歴から次に買う時期を予測します。

現時点ではログインやサーバー保存はなく、データはブラウザのlocalStorageに保存しています。Vercelにデプロイすることで、スマホやPCのブラウザからアクセスできます。

## 2. 使っている言語

### TypeScript

TypeScriptはJavaScriptに型を追加した言語です。

JavaScriptはWebアプリを動かす基本的な言語ですが、大きくなると「この値は文字列なのか数値なのか」「このデータにはどんな項目があるのか」が分かりづらくなります。

TypeScriptを使うと、たとえば商品データを次のように定義できます。

```ts
type Item = {
  id: string;
  name: string;
  currentStock: number | null;
};
```

これにより、開発中に入力ミスやデータの使い方の間違いに気づきやすくなります。

類似:

- JavaScript: 型がない、最も基本
- TypeScript: JavaScriptに型を追加
- Dart: Flutterでよく使う
- Kotlin: Androidアプリでよく使う

## 3. 使っているフレームワーク

### Next.js

Next.jsはReactを使ったWebアプリを作りやすくするフレームワークです。

Reactだけでも画面は作れますが、ページごとのURL管理、ビルド、公開、本番向け最適化などを自分で整える必要があります。Next.jsはそれらをまとめて面倒見てくれます。

このアプリでは、次のようにファイルを置くことでページが作られています。

```text
app/page.tsx              -> /
app/items/page.tsx        -> /items
app/items/new/page.tsx    -> /items/new
```

役割:

- URLごとの画面管理
- Reactアプリの実行
- 本番ビルド
- Vercelとの相性が良い

類似サービス、類似フレームワーク:

- React Router: Reactでルーティングを作るライブラリ
- Remix: Web標準寄りのReactフレームワーク
- Nuxt: Vue.js版のNext.jsのようなもの
- SvelteKit: Svelte向けのフレームワーク

## 4. React

Reactは画面をコンポーネントという部品に分けて作るためのライブラリです。

たとえば、このアプリでは以下のような部品があります。

- 商品一覧テーブル
- ステータスバッジ
- 商品登録フォーム
- ページ見出し

Reactを使うと、同じような見た目や動きを部品化して再利用できます。

説明するときの言い方:

「Reactで画面部品を作り、Next.jsでページや公開の仕組みを整えています。」

## 5. Tailwind CSS

Tailwind CSSは、CSSを効率よく書くための仕組みです。

通常のCSSでは、クラス名を考えてからCSSファイルにスタイルを書きます。Tailwindでは、HTMLやReactの中に `px-4`、`text-sm`、`bg-white` のような短いクラスを書いてデザインします。

メリット:

- 画面をすばやく作れる
- デザインのばらつきを抑えやすい
- レスポンシブ対応がしやすい

類似:

- CSS Modules
- styled-components
- Emotion
- Chakra UI
- Material UI

## 6. lucide-react

lucide-reactはアイコンライブラリです。

このアプリでは、ホーム、商品一覧、登録、買い物リスト、編集、削除などのアイコンに使っています。

類似:

- Font Awesome
- Heroicons
- Material Icons

## 7. localStorage

localStorageは、ブラウザにデータを保存する仕組みです。

このアプリでは、商品データや購入履歴をlocalStorageに保存しています。

メリット:

- サーバー不要
- ログイン不要
- すぐ使える

デメリット:

- 端末ごとにデータが別
- PCで登録したデータはスマホに自動共有されない
- ブラウザのデータ削除で消える可能性がある
- 家族共有に向かない

説明するときの言い方:

「今はMVPなので、データはサーバーではなくブラウザ内に保存しています。今後はSupabaseなどに移す想定です。」

## 8. Supabase

Supabaseは、Webアプリ用のバックエンドサービスです。

データベース、ログイン、ファイル保存などを提供してくれます。Firebaseに近いですが、内部ではPostgreSQLという本格的なデータベースを使っています。

HomeStock AIでSupabaseを使うとできること:

- PCとスマホで同じデータを見る
- ログイン
- 家族共有
- データのバックアップ
- 将来的な分析

類似:

- Firebase
- AWS Amplify
- Appwrite
- PlanetScale

## 9. Firebase

FirebaseはGoogleが提供するアプリ開発向けバックエンドサービスです。

ログイン、データベース、通知、ホスティングなどができます。

Supabaseとのざっくりした違い:

- Firebase: Google製、リアルタイム同期が強い、NoSQL中心
- Supabase: PostgreSQL中心、SQLで扱いやすい、オープンソース寄り

このアプリでは、購入履歴や商品データが表形式なので、Supabaseの方が説明しやすく相性も良いです。

## 10. Vercel

VercelはWebアプリを公開するためのサービスです。

Next.jsを作っている会社が提供しているため、Next.jsとの相性がとても良いです。

GitHubと連携すると、`git push` するだけで自動的にビルド、公開してくれます。

役割:

- アプリをインターネットに公開
- GitHub push時の自動デプロイ
- 本番URLの発行
- 環境変数の管理

類似:

- Netlify
- Cloudflare Pages
- Render
- Railway
- Fly.io

説明するときの言い方:

「アプリ本体はNext.jsで作っていて、公開はVercelを使っています。GitHubにpushすると自動で新しいバージョンが公開されます。」

## 11. Cloudflare

CloudflareはWebサイトの配信、DNS、セキュリティ、トンネルなどを提供するサービスです。

HomeStock AIで関係しそうなCloudflare機能:

- Cloudflare Pages: Vercelの代わりにWebアプリを公開
- Cloudflare Tunnel: ローカル開発中のアプリを一時的に外部公開
- Cloudflare DNS: 独自ドメインを管理
- Cloudflare Workers: サーバーレス処理

現時点ではVercelで十分です。独自ドメインやCloudflare系の運用をしたくなったら検討します。

## 12. Git

Gitはソースコードの履歴を管理するツールです。

できること:

- 変更履歴を残す
- 前の状態に戻す
- GitHubへアップロードする
- Vercelと連携する

基本コマンド:

```bash
git status
git add .
git commit -m "変更内容"
git push
```

## 13. GitHub

GitHubはGitリポジトリをクラウドで管理するサービスです。

HomeStock AIでは、GitHubにコードを置き、Vercelがそのコードを見て自動デプロイします。

類似:

- GitLab
- Bitbucket

## 14. このアプリの技術構成を説明する例

短く説明する場合:

「HomeStock AIは、Next.js、React、TypeScriptで作った家庭用ストック管理Webアプリです。購入履歴をブラウザに保存し、購入間隔から次回購入日を予測します。公開はVercel、コード管理はGitHubです。」

少し詳しく説明する場合:

「画面はReactコンポーネントで作り、Next.jsのApp Routerでページを分けています。デザインはTailwind CSSです。今はMVPなのでデータはlocalStorageに保存していますが、将来的にはSupabaseに移して、PCとスマホの同期や家族共有をできるようにする想定です。Vercelにデプロイしているので、スマホからもURLでアクセスできます。」

## 15. よく聞かれそうな質問への答え

### Q. これはスマホアプリですか？

A. 今はスマホアプリではなく、スマホでも見られるWebアプリです。将来的にPWA化すると、ホーム画面に追加してアプリのように使えます。

### Q. データはどこに保存されていますか？

A. 現時点ではブラウザ内のlocalStorageに保存されています。そのため端末ごとにデータが別です。今後Supabaseに移すと、ログインして複数端末で共有できます。

### Q. AIはもう使っていますか？

A. まだ外部AI APIには接続していません。今はAIおすすめボタンにダミーデータを表示しています。将来的にOpenAI APIなどへ接続しやすいよう、処理は関数として分けています。

### Q. Cloudflareは必要ですか？

A. 今は必須ではありません。Vercelで公開できます。Cloudflareは独自ドメイン、DNS、Cloudflare Pages、Tunnelを使いたい場合に検討します。

### Q. なぜ使用量を毎回入力しないのですか？

A. 家庭用アプリでは入力負荷が高いと続きにくいからです。このアプリは購入履歴だけを記録し、再購入タイミングから使用ペースを推定する方針です。
