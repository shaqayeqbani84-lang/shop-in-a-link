import { describe, it, expect } from "vitest";
import { generateOtp, hashOtp, verifyOtpHash, shouldExposeOtp, hashToken, newSessionToken, maskPhone } from "../src/lib/otp";
import { sessionCookieName } from "../src/lib/cookie";
const S = "s".repeat(40);

describe("OTP", () => {
  it("کد ۶ رقمی", () => { for (let i = 0; i < 200; i++) expect(generateOtp()).toMatch(/^\d{6}$/); });
  it("هش به شماره و کد وابسته است", () => {
    const h = hashOtp(S, "09121111111", "123456");
    expect(verifyOtpHash(S, "09121111111", "123456", h)).toBe(true);
    expect(verifyOtpHash(S, "09121111111", "654321", h)).toBe(false);
    expect(verifyOtpHash(S, "09122222222", "123456", h)).toBe(false);
    expect(verifyOtpHash("x".repeat(40), "09121111111", "123456", h)).toBe(false);
    expect(h).not.toContain("123456");
  });
  it("هش خراب باعث خطا نمی‌شود", () => { expect(verifyOtpHash(S, "09121111111", "123456", "zz")).toBe(false); });
});

describe("نمایش کد آزمایشی", () => {
  it("در production هرگز نمایش داده نمی‌شود، حتی با پرچم true", () => {
    expect(shouldExposeOtp({ NODE_ENV: "production", OTP_DEBUG_SHOW_CODE: "true" })).toBe(false);
    expect(shouldExposeOtp({ NODE_ENV: "production", OTP_DEBUG_SHOW_CODE: "false" })).toBe(false);
  });
  it("در توسعه فقط با پرچم صریح", () => {
    expect(shouldExposeOtp({ NODE_ENV: "development", OTP_DEBUG_SHOW_CODE: "true" })).toBe(true);
    expect(shouldExposeOtp({ NODE_ENV: "development", OTP_DEBUG_SHOW_CODE: "false" })).toBe(false);
  });
});

describe("نشست", () => {
  it("توکن تصادفی و هش یک‌طرفه", () => {
    const a = newSessionToken(), b = newSessionToken();
    expect(a).not.toBe(b); expect(a).toHaveLength(64);
    expect(hashToken(a)).not.toBe(a); expect(hashToken(a)).toBe(hashToken(a));
  });
  it("نام کوکی در production امن است", () => {
    expect(sessionCookieName("production")).toBe("__Host-sil_session");
    expect(sessionCookieName("development")).toBe("sil_session");
  });
  it("پوشاندن شماره", () => { expect(maskPhone("09121111111")).toBe("0912***1111"); });
});
