import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy } from "@/lib/contentSecurityPolicy";

function directives(csp: string): Record<string, string> {
  return Object.fromEntries(
    csp.split("; ").map((part) => {
      const [name, ...values] = part.split(" ");
      return [name, values.join(" ")];
    })
  );
}

describe("buildContentSecurityPolicy", () => {
  const prod = directives(
    buildContentSecurityPolicy({ nonce: "abc", supabaseUrl: "https://xyz.supabase.co/", isDev: false, isHttps: true })
  );

  it("本番はnonce付きスクリプトのみ許可し、unsafe-inline / unsafe-eval を含まない", () => {
    expect(prod["script-src"]).toBe("'self' 'nonce-abc' 'strict-dynamic'");
    expect(prod["style-src"]).toBe("'self' 'nonce-abc'");
    expect(Object.values(prod).join(" ")).not.toMatch(/unsafe-(inline|eval)/);
  });

  it("通信先は自サイトとSupabaseのオリジンだけ", () => {
    expect(prod["connect-src"]).toBe("'self' https://xyz.supabase.co");
  });

  it("埋め込み・プラグイン・base書き換えを禁止し、Service Workerとmanifestは自サイトのみ", () => {
    expect(prod["frame-ancestors"]).toBe("'none'");
    expect(prod["object-src"]).toBe("'none'");
    expect(prod["base-uri"]).toBe("'self'");
    expect(prod["worker-src"]).toBe("'self'");
    expect(prod["manifest-src"]).toBe("'self'");
    expect("upgrade-insecure-requests" in prod).toBe(true);
  });

  it("Supabase未設定・不正なURLなら自サイトのみ", () => {
    for (const supabaseUrl of [undefined, "", "not a url", "javascript:alert(1)"]) {
      const csp = directives(buildContentSecurityPolicy({ nonce: "n", supabaseUrl, isDev: false, isHttps: false }));
      expect(csp["connect-src"]).toBe("'self'");
      expect("upgrade-insecure-requests" in csp).toBe(false);
    }
  });

  it("開発時だけ unsafe-eval と WebSocket を許可", () => {
    const dev = directives(buildContentSecurityPolicy({ nonce: "n", isDev: true, isHttps: false }));
    expect(dev["script-src"]).toContain("'unsafe-eval'");
    expect(dev["connect-src"]).toBe("'self' ws: wss:");
  });
});
