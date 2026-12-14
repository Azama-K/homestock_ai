"use client";

import { LogOut } from "lucide-react";
import { useAppDataContext } from "@/components/AppDataProvider";

export function AccountMenu() {
  const { backend, userEmail, signOut } = useAppDataContext();
  if (backend !== "supabase" || !userEmail) return null;

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="hidden max-w-[14rem] truncate text-xs text-ink/55 sm:inline" title={userEmail}>
        {userEmail}
      </span>
      <button
        type="button"
        onClick={() => {
          if (window.confirm("ログアウトしますか？")) void signOut();
        }}
        className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs font-bold text-ink/70 hover:bg-mint"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        ログアウト
      </button>
    </div>
  );
}
