// Content-Security-Policy の組み立て。proxy.ts からリクエストごとに呼ぶ。
// Next.js はページにインラインスクリプトを埋め込むため、リクエストごとのnonceで許可する
// (nonce付きのスクリプトから読み込まれたものだけ実行できる = 'strict-dynamic')。

export function buildContentSecurityPolicy({
  nonce,
  supabaseUrl,
  isDev,
  isHttps
}: {
  nonce: string;
  supabaseUrl?: string;
  isDev: boolean;
  isHttps: boolean;
}): string {
  const connectSrc = ["'self'"];
  const supabaseOrigin = toOrigin(supabaseUrl);
  if (supabaseOrigin) connectSrc.push(supabaseOrigin);
  // 開発時の Hot Reload は WebSocket を使う
  if (isDev) connectSrc.push("ws:", "wss:");

  const directives = [
    "default-src 'self'",
    // 'unsafe-eval' は開発時のReactのデバッグ機能にだけ必要
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src ${connectSrc.join(" ")}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ];
  if (isHttps) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

function toOrigin(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.origin : null;
  } catch {
    return null;
  }
}
