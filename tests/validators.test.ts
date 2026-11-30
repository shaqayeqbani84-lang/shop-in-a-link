import { describe, it, expect } from "vitest";
import { otpRequestSchema, otpVerifySchema } from "../src/lib/validators";
describe("اعتبارسنجی OTP", () => {
  it("نرمال‌سازی اعداد فارسی", () => {
    expect(otpVerifySchema.parse({ phone: "۰۹۱۲۱۱۱۱۱۱۱", code: "۱۲۳۴۵۶" })).toEqual({ phone: "09121111111", code: "123456" });
  });
  it("ورودی نامعتبر رد می‌شود", () => {
    expect(otpRequestSchema.safeParse({ phone: "0812" }).success).toBe(false);
    expect(otpVerifySchema.safeParse({ phone: "09121111111", code: "12ab" }).success).toBe(false);
  });
});
