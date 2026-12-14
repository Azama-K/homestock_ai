import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Home, ListChecks, PlusCircle, ShoppingCart, TriangleAlert } from "lucide-react";
import { AccountMenu } from "@/components/AccountMenu";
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

const navItems = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/items", label: "商品", icon: ListChecks },
  { href: "/items/new", label: "登録", icon: PlusCircle },
  { href: "/recommendations", label: "購入推奨", icon: TriangleAlert },
  { href: "/shopping-list", label: "買い物", icon: ShoppingCart }
];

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
                    <nav className="hidden items-center gap-1 md:flex">
                      {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="focus-ring flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink/75 hover:bg-mint hover:text-ink"
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            {item.label}
                          </Link>
                        );
                      })}
                    </nav>
                  </SignedInOnly>
                  <AccountMenu />
                </div>
              </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:py-8">
              <AppContentGate>{children}</AppContentGate>
            </main>
            <SignedInOnly>
              <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-black/10 bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="focus-ring flex flex-col items-center gap-1 px-1 py-2 text-[11px] font-medium text-ink/75"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </SignedInOnly>
          </div>
        </AppDataProvider>
      </body>
    </html>
  );
}
