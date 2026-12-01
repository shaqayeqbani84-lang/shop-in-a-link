import { describe, it, expect } from "vitest";
import { formatCard, isValidCard, normalizeCard } from "../src/lib/card";
import { availableMethods } from "../src/lib/payment/methods";
import { createZarinpal } from "../src/lib/payment/zarinpal";
import { paymentSettingsSchema, paymentActionSchema } from "../src/lib/validators";
import { getEnv } from "../src/lib/env";

describe("شماره کارت", () => {
  it("Luhn و نرمال‌سازی", () => {
    expect(isValidCard("4111111111111111")).toBe(true);
    expect(isValidCard("4111111111111112")).toBe(false);
    expect(isValidCard("411111111111111")).toBe(false);
    expect(normalizeCard("۴۱۱۱ ۱۱۱۱-۱۱۱۱ ۱۱۱۱")).toBe("4111111111111111");
    expect(formatCard("4111111111111111")).toBe("4111 1111 1111 1111");
  });
  it("تنظیمات پرداخت", () => {
    const ok = { acceptCard: true, acceptOnline: false, cardNumber: "4111 1111 1111 1111", cardHolder: "سارا احمدی" };
    expect(paymentSettingsSchema.parse(ok).cardNumber).toBe("4111111111111111");
    expect(paymentSettingsSchema.safeParse({ ...ok, cardNumber: "1234" }).success).toBe(false);
    expect(paymentSettingsSchema.safeParse({ ...ok, cardHolder: "" }).success).toBe(false);
    expect(paymentSettingsSchema.safeParse({ acceptCard: false, acceptOnline: true }).success).toBe(true);
    expect(paymentActionSchema.safeParse({ action: "refund" }).success).toBe(false);
  });
});
describe("روش‌های پرداخت قابل ارائه", () => {
  const store = { acceptCard: true, acceptOnline: true, cardNumber: "4111111111111111", cardHolder: "x" };
  it("آنلاین آزمایشی در production هرگز فعال نیست", () => {
    expect(availableMethods(store, { NODE_ENV: "production", PAYMENT_MODE: "sandbox" }).online).toBe(false);
    expect(availableMethods(store, { NODE_ENV: "development", PAYMENT_MODE: "sandbox" }).online).toBe(true);
  });
  it("live فقط با کد پذیرنده", () => {
    expect(availableMethods(store, { NODE_ENV: "production", PAYMENT_MODE: "live" }).online).toBe(false);
    expect(availableMethods(store, { NODE_ENV: "production", PAYMENT_MODE: "live", ZARINPAL_MERCHANT_ID: "m" }).online).toBe(true);
  });
  it("کارت‌به‌کارت بدون اطلاعات کارت یا با خاموش‌بودن غیرفعال است", () => {
    expect(availableMethods({ ...store, cardNumber: null }, { NODE_ENV: "development", PAYMENT_MODE: "sandbox" }).card).toBe(false);
    expect(availableMethods({ ...store, acceptCard: false }, { NODE_ENV: "development", PAYMENT_MODE: "sandbox" }).card).toBe(false);
  });
  it("env: live بدون کد پذیرنده رد می‌شود", () => {
    const b = { DATABASE_URL: "postgresql://x", APP_URL: "http://localhost:3000", AUTH_SECRET: "a".repeat(32) };
    expect(() => getEnv({ ...b, PAYMENT_MODE: "live" })).toThrow(/ZARINPAL/);
    expect(getEnv({ ...b, PAYMENT_MODE: "live", ZARINPAL_MERCHANT_ID: "m" }).PAYMENT_MODE).toBe("live");
  });
});
describe("آداپتور زرین‌پال", () => {
  const fake = (payload: unknown) => { const calls: { url: string; body: any }[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    const f = (async (url: string, init: { body: string }) => { calls.push({ url, body: JSON.parse(init.body) }); return { json: async () => payload }; }) as unknown as typeof fetch; return { f, calls }; };
  it("درخواست: مبلغ به ریال و آدرس پرداخت", async () => {
    const { f, calls } = fake({ data: { code: 100, authority: "A000123" } });
    const r = await createZarinpal("mid", f).request({ amountToman: 50000, description: "t", callbackUrl: "https://x/cb", mobile: "09121111111" });
    expect(calls[0].url).toBe("https://payment.zarinpal.com/pg/v4/payment/request.json");
    expect(calls[0].body).toMatchObject({ merchant_id: "mid", amount: 500000, callback_url: "https://x/cb" });
    expect(r).toEqual({ authority: "A000123", payUrl: "https://payment.zarinpal.com/pg/StartPay/A000123" });
  });
  it("خطای درگاه exception می‌دهد", async () => {
    await expect(createZarinpal("m", fake({ data: [], errors: { code: -9 } }).f).request({ amountToman: 1000, description: "t", callbackUrl: "x" })).rejects.toThrow();
  });
  it("تأیید: کد ۱۰۰ و ۱۰۱ موفق، بقیه ناموفق؛ مبلغ به ریال", async () => {
    const a = fake({ data: { code: 100, ref_id: 777 } });
    expect(await createZarinpal("m", a.f).verify({ authority: "A1", amountToman: 2000 })).toEqual({ ok: true, refId: "777" });
    expect(a.calls[0].body.amount).toBe(20000);
    expect((await createZarinpal("m", fake({ data: { code: 101, ref_id: 5 } }).f).verify({ authority: "A1", amountToman: 1 })).ok).toBe(true);
    expect((await createZarinpal("m", fake({ data: { code: -50 } }).f).verify({ authority: "A1", amountToman: 1 })).ok).toBe(false);
    expect((await createZarinpal("m", fake(null).f).verify({ authority: "A1", amountToman: 1 })).ok).toBe(false);
  });
});
