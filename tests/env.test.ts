import { describe, it, expect } from "vitest";
import { getEnv } from "../src/lib/env";
const base = { DATABASE_URL: "postgresql://x", APP_URL: "http://localhost:3000", AUTH_SECRET: "a".repeat(32) };
describe("env", () => {
  it("مقادیر پیش‌فرض", () => { const e = getEnv({ ...base, NODE_ENV: "development" }); expect(e.OTP_DEBUG_SHOW_CODE).toBe("false"); });
  it("نبود DATABASE_URL خطا می‌دهد", () => { expect(() => getEnv({ APP_URL: "http://x.com", AUTH_SECRET: "a".repeat(32) })).toThrow(); });
  it("نمایش OTP در production رد می‌شود", () => {
    expect(() => getEnv({ ...base, NODE_ENV: "production", OTP_DEBUG_SHOW_CODE: "true" })).toThrow(/OTP/);
    expect(() => getEnv({ ...base, NODE_ENV: "development", OTP_DEBUG_SHOW_CODE: "true" })).not.toThrow();
  });
  it("AUTH_SECRET کوتاه رد می‌شود", () => { expect(() => getEnv({ ...base, AUTH_SECRET: "short" })).toThrow(/AUTH_SECRET/); });
  it("خطا مقدار محرمانه را فاش نمی‌کند", () => {
    try { getEnv({ DATABASE_URL: "", APP_URL: "secret-not-url" }); } catch (e) { expect(String(e)).not.toContain("secret-not-url"); }
  });
});
