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
  it("متغیرهای اختیاریِ خالی نادیده گرفته می‌شوند (مثل .env.example)", () => { expect(() => getEnv({ ...base, CRON_SECRET: "", BLOB_READ_WRITE_TOKEN: "", ZARINPAL_MERCHANT_ID: "" })).not.toThrow(); expect(() => getEnv({ ...base, AUTH_SECRET: "", NODE_ENV: "production" })).toThrow(/AUTH_SECRET/); });
  it("در توسعه، نبود AUTH_SECRET مقدار موقت ثابت می‌گیرد (۶۴ حرف) و کوتاه‌بودن همچنان رد می‌شود", () => {
    const { AUTH_SECRET: _omit, ...noSecret } = base; void _omit;
    const a = getEnv(noSecret), b = getEnv(noSecret);
    expect(a.AUTH_SECRET).toHaveLength(64); expect(a.AUTH_SECRET).toBe(b.AUTH_SECRET);
    expect(() => getEnv({ ...noSecret, AUTH_SECRET: "short" })).toThrow(/AUTH_SECRET/);
  });
  it("AUTH_SECRET کوتاه رد می‌شود", () => { expect(() => getEnv({ ...base, AUTH_SECRET: "short" })).toThrow(/AUTH_SECRET/); });
  it("خطا مقدار محرمانه را فاش نمی‌کند", () => {
    try { getEnv({ DATABASE_URL: "", APP_URL: "secret-not-url" }); } catch (e) { expect(String(e)).not.toContain("secret-not-url"); }
  });
});
