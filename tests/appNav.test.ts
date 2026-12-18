import { describe, expect, it } from "vitest";
import { isNavItemActive } from "@/components/AppNav";

describe("isNavItemActive", () => {
  it("ホームはトップページだけ", () => {
    expect(isNavItemActive("/", "/")).toBe(true);
    expect(isNavItemActive("/", "/items")).toBe(false);
  });

  it("商品一覧・詳細・編集は「商品」、登録画面は「登録」", () => {
    expect(isNavItemActive("/items", "/items")).toBe(true);
    expect(isNavItemActive("/items", "/items/abc")).toBe(true);
    expect(isNavItemActive("/items", "/items/abc/edit")).toBe(true);
    expect(isNavItemActive("/items", "/items/new")).toBe(false);
    expect(isNavItemActive("/items/new", "/items/new")).toBe(true);
  });

  it("その他は同じパスのとき", () => {
    expect(isNavItemActive("/shopping-list", "/shopping-list")).toBe(true);
    expect(isNavItemActive("/shopping-list", "/recommendations")).toBe(false);
  });
});
