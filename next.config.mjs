/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // 資料ページはアプリ内に導線を置かず、URL直接入力で開く。/doc でも開けるようにする
    return [{ source: "/doc", destination: "/docs", permanent: false }];
  },
  async headers() {
    return [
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
