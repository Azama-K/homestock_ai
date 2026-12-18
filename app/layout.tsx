import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AccountMenu } from "@/components/AccountMenu";
import { BottomNav, TopNav } from "@/components/AppNav";
import { AppContentGate, AppDataProvider, SignedInOnly } from "@/components/AppDataProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeStock AI",
  description: "家庭内の消耗品の購入履歴から次回購入時期を予測するWebアプリ",
  applicationName: "HomeStock AI",
  appleWebApp: {
    capable: true,
    title: "HomeStock",
    statusBarStyle: "default"
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2f6f5e"
};


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // CSPのnonceはリクエストごとに変わるため、ページを毎回サーバーで生成する(静的生成ではnonceを付けられない)
  await connection();
  return (
    <html lang="ja">
      <body>
        <ServiceWorkerRegister />
        <AppDataProvider>
          <div className="min-h-screen">
            <header className="sticky top-0 z-20 border-b pt-[env(safe-area-inset-top)] border-black/10 bg-paper/95 backdrop-blur">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
                <Link href="/" className="focus-ring rounded-sm text-lg font-bold tracking-normal text-ink">
                  HomeStock AI
                </Link>
                <div className="flex items-center gap-3">
                  <SignedInOnly>
                    <TopNav />
                  </SignedInOnly>
                  <AccountMenu />
                </div>
              </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:py-8">
              <AppContentGate>{children}</AppContentGate>
            </main>
            <SignedInOnly>
              <BottomNav />
            </SignedInOnly>
          </div>
        </AppDataProvider>
      </body>
    </html>
  );
}
