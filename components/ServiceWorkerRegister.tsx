"use client";

import { useEffect } from "react";

// 本番ビルドでのみService Workerを登録する。
// 開発中にキャッシュが残ると変更が反映されず混乱するため、devでは登録しない。
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
      console.error("Service Workerの登録に失敗しました", error);
    });
  }, []);

  return null;
}
