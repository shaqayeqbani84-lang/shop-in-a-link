import { describe, it, expect } from "vitest";
import { PAGE_SIZE, pageArgs, pageInfo, parsePage } from "../src/lib/paging";
describe("صفحه‌بندی", () => {
  it("parsePage: ورودی نامعتبر → ۱", () => {
    for (const v of [undefined, "", "abc", "0", "-3", "1.5e9", "99999"]) expect(parsePage(v)).toBe(v === "1.5e9" ? 1 : 1);
    expect(parsePage("3")).toBe(3);
  });
  it("pageArgs", () => { expect(pageArgs(1)).toEqual({ skip: 0, take: PAGE_SIZE }); expect(pageArgs(3, 50)).toEqual({ skip: 100, take: 50 }); });
  it("pageInfo: کران‌ها و صفحه خارج از محدوده", () => {
    expect(pageInfo(0, 1)).toMatchObject({ pages: 1, hasPrev: false, hasNext: false });
    expect(pageInfo(26, 1)).toMatchObject({ pages: 2, hasNext: true });
    expect(pageInfo(26, 99)).toMatchObject({ page: 2, hasPrev: true, hasNext: false });
    expect(pageInfo(50, 2).pages).toBe(2);
  });
});
