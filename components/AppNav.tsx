"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListChecks, PlusCircle, ShoppingCart, TriangleAlert, type LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon };

const navItems: NavItem[] = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/items", label: "商品", icon: ListChecks },
  { href: "/items/new", label: "登録", icon: PlusCircle },
  { href: "/recommendations", label: "購入推奨", icon: TriangleAlert },
  { href: "/shopping-list", label: "買い物", icon: ShoppingCart }
];

// 今いる画面がどのメニューに当たるか。商品詳細・編集は「商品」、登録画面は「登録」。
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/items") return pathname.startsWith("/items") && !pathname.startsWith("/items/new");
  return pathname === href || pathname.startsWith(`${href}/`);
}

// 押した直後から色を付けるため、遷移中のメニューを覚えておく(画面の読み込みを待たない)
function usePendingHref(pathname: string) {
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null);
  // 画面が切り替わったら(またはキャンセルされたら)元の判定に戻す
  const pendingHref = pending && pending.from === pathname ? pending.href : null;
  return {
    pendingHref,
    // 同じ画面を押した時や、新しいタブで開く操作(Ctrl/⌘クリックなど)では画面が切り替わらないので覚えない
    markPending: (href: string, event: React.MouseEvent) => {
      if (href === pathname || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      setPending({ href, from: pathname });
    }
  };
}

// iOSのSafari/ホーム画面アプリは、touchstartの処理が無い要素では押している間の :active が効かない
const enableActiveState = () => {};

export function BottomNav() {
  const pathname = usePathname();
  const { pendingHref, markPending } = usePendingHref(pathname);

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-30 grid select-none grid-cols-5 border-t border-black/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pendingHref ? pendingHref === item.href : isNavItemActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onTouchStart={enableActiveState}
            onClick={(event) => markPending(item.href, event)}
            className={`group flex flex-col items-center gap-0.5 px-1 pb-1.5 pt-2 text-[11px] font-medium outline-none transition-colors [-webkit-tap-highlight-color:transparent] focus-visible:bg-mint ${
              isActive ? "font-bold text-leaf" : "text-ink/60 active:text-leaf"
            }`}
          >
            <span
              className={`flex h-8 w-14 items-center justify-center rounded-full transition duration-150 ease-out motion-safe:group-active:scale-110 group-active:bg-mint ${
                isActive ? "bg-mint" : ""
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const { pendingHref, markPending } = usePendingHref(pathname);

  return (
    <nav aria-label="メインメニュー" className="hidden items-center gap-1 md:flex">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pendingHref ? pendingHref === item.href : isNavItemActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onClick={(event) => markPending(item.href, event)}
            className={`focus-ring flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive ? "bg-mint font-bold text-leaf" : "font-medium text-ink/75 hover:bg-mint hover:text-ink active:bg-mint"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
