import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Home, ListChecks, PlusCircle, ShoppingCart, TriangleAlert } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeStock AI",
  description: "家庭内の消耗品の購入履歴から次回購入時期を予測するWebアプリ"
};

const navItems = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/items", label: "商品", icon: ListChecks },
  { href: "/items/new", label: "登録", icon: PlusCircle },
  { href: "/recommendations", label: "購入推奨", icon: TriangleAlert },
  { href: "/shopping-list", label: "買い物", icon: ShoppingCart },
  { href: "/docs", label: "資料", icon: BookOpen }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="min-h-screen">
          <header className="sticky top-0 z-20 border-b border-black/10 bg-paper/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <Link href="/" className="focus-ring rounded-sm text-lg font-bold tracking-normal text-ink">
                HomeStock AI
              </Link>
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
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 pb-24 md:py-8">{children}</main>
          <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-black/10 bg-paper md:hidden">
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
        </div>
      </body>
    </html>
  );
}
