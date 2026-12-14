/** @type {import('next').NextConfig} */

// すべての応答に付けるセキュリティヘッダー(CSPはページごとにnonceが要るので proxy.ts で付ける)
const securityHeaders = [
  // 宣言と違う種類のファイルとして解釈させない
  { key: "X-Content-Type-Options", value: "nosniff" },
  // 他サイトへ移動するとき、URLのパスや検索条件を渡さない
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // 他サイトのiframeに埋め込ませない(クリックジャッキング対策。CSPのframe-ancestorsと同じ意味の旧来版)
  { key: "X-Frame-Options", value: "DENY" },
  // 使わない端末機能は無効化
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  // 別サイトから開かれたときにwindowを操作させない
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // httpsだけで接続させる(Vercelは自動でhttpsになる)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }
];

const nextConfig = {
  reactStrictMode: true,
  // レスポンスヘッダーにNext.jsの利用を表示しない
  poweredByHeader: false,
  // 資料ページはリクエストごとにMarkdownファイルを読むため、サーバー関数に同梱させる
  outputFileTracingIncludes: {
    "/docs/[slug]": ["./public/readable-docs/**/*"]
  },
  async redirects() {
    // 資料ページはアプリ内に導線を置かず、URL直接入力で開く。/doc でも開けるようにする
    return [{ source: "/doc", destination: "/docs", permanent: false }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Service Worker自体は常に最新を取得させる
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" }
        ]
      }
    ];
  }
};

export default nextConfig;
