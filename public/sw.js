// HomeStock AI Service Worker
// - 画面(HTML): ネットワーク優先。オフライン時はキャッシュ、それも無ければ /offline
// - Next.jsのビルド済み静的ファイル・アイコン: キャッシュ優先(ファイル名にハッシュ付きのため安全)
// データ本体はlocalStorageにあるため、画面とJSがキャッシュされていればオフラインでも動作する。

const VERSION = "v1";
const PAGE_CACHE = `homestock-pages-${VERSION}`;
const ASSET_CACHE = `homestock-assets-${VERSION}`;
const OFFLINE_URL = "/offline";
const PRECACHE_URLS = ["/", "/items", "/items/new", "/recommendations", "/shopping-list", OFFLINE_URL];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("homestock-") && key !== PAGE_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/");
}

async function networkFirst(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: request.mode === "navigate" });
    if (cached) return cached;
    if (request.mode === "navigate") {
      const offline = await cache.match(OFFLINE_URL);
      if (offline) return offline;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // 画面遷移(HTML)のみネットワーク優先で扱う。
  // RSCデータはヘッダーで内容が変わるためキャッシュしない(オフライン時はNext.jsが通常遷移にフォールバックする)
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
  }
});
