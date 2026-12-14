import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "HomeStock AI",
    short_name: "HomeStock",
    description: "家庭内の消耗品の購入履歴から次回購入時期を予測するWebアプリ",
    lang: "ja",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbfaf6",
    theme_color: "#2f6f5e",
    categories: ["lifestyle", "shopping", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ],
    shortcuts: [
      { name: "買い物リスト", url: "/shopping-list", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "商品を登録", url: "/items/new", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] }
    ]
  };
}
