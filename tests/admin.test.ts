import { describe, it, expect } from "vitest";
import { SALES_STATUSES, bucketByDay, dayKey, topProducts } from "../src/lib/analytics";
import { assignSchema, planSchema, toggleSchema, ticketCreateSchema, ticketStatusSchema } from "../src/lib/validators";
import { availableMethods } from "../src/lib/payment/methods";

describe("تحلیل فروش", () => {
  it("روز به وقت تهران محاسبه می‌شود", () => {
    expect(dayKey(new Date("2026-01-01T21:00:00Z"))).toBe("2026-01-02"); // ۰۰:۳۰ تهران
    expect(dayKey(new Date("2026-01-01T20:00:00Z"))).toBe("2026-01-01");
  });
  it("سطل‌بندی روزانه: روزهای خالی صفر و جمع درست", () => {
    const now = new Date("2026-03-10T12:00:00Z");
    const r = bucketByDay([{ createdAt: new Date("2026-03-10T08:00:00Z"), totalToman: 1000 }, { createdAt: new Date("2026-03-10T09:00:00Z"), totalToman: 500 }, { createdAt: new Date("2026-03-08T09:00:00Z"), totalToman: 200 }, { createdAt: new Date("2025-01-01T00:00:00Z"), totalToman: 9 }], 3, now);
    expect(r.map((d) => d.date)).toEqual(["2026-03-08", "2026-03-09", "2026-03-10"]);
    expect(r.map((d) => d.total)).toEqual([200, 0, 1500]);
    expect(r.map((d) => d.count)).toEqual([1, 0, 2]);
  });
  it("پرفروش‌ها: تجمیع تنوع‌ها و مرتب‌سازی بر اساس مبلغ", () => {
    const t = topProducts([
      { productId: "a", nameSnapshot: "گردنبند (قرمز / M)", quantity: 1, unitPriceToman: 100 }, { productId: "a", nameSnapshot: "گردنبند (آبی)", quantity: 2, unitPriceToman: 100 },
      { productId: "b", nameSnapshot: "انگشتر", quantity: 1, unitPriceToman: 500 },
    ]);
    expect(t[0]).toMatchObject({ productId: "b", total: 500 });
    expect(t[1]).toMatchObject({ productId: "a", name: "گردنبند", quantity: 3, total: 300 });
  });
  it("فروش شامل لغوشده و پرداخت‌نشده نیست", () => { expect(SALES_STATUSES).not.toContain("CANCELLED"); expect(SALES_STATUSES).not.toContain("AWAITING_PAYMENT"); });
});
describe("اعتبارسنجی مدیریت", () => {
  const plan = { name: "ویژه", priceToman: 150000, maxProducts: 500, durationDays: 30, allowOnline: true, advancedReports: false, isActive: true, features: ["الف"] };
  it("پلن", () => {
    expect(planSchema.safeParse({ ...plan, slug: "vip-1" }).success).toBe(true);
    expect(planSchema.safeParse({ ...plan, slug: "Bad Slug" }).success).toBe(false);
    expect(planSchema.safeParse({ ...plan, maxProducts: 0 }).success).toBe(false);
    expect(planSchema.safeParse({ ...plan, priceToman: null }).success).toBe(false);
    expect(planSchema.safeParse({ ...plan, features: Array(11).fill("x") }).success).toBe(false);
  });
  it("تخصیص اشتراک و toggle و تیکت", () => {
    expect(assignSchema.parse({ phone: "۰۹۱۲۱۱۱۱۱۱۱", planSlug: "pro", days: 30 }).phone).toBe("09121111111");
    expect(assignSchema.safeParse({ phone: "09121111111", planSlug: "pro", days: 0 }).success).toBe(false);
    expect(toggleSchema.safeParse({ entity: "plan", id: "x", isActive: true }).success).toBe(false);
    expect(ticketCreateSchema.safeParse({ subject: "ab", body: "متن کافی است" }).success).toBe(false);
    expect(ticketCreateSchema.parse({ subject: "مشکل پرداخت", body: "توضیح کامل مشکل" }).category).toBe("GENERAL");
    expect(ticketStatusSchema.safeParse({ status: "DONE" }).success).toBe(false);
  });
  it("پلن بدون پرداخت آنلاین، آنلاین را خاموش می‌کند", () => {
    const s = { acceptCard: true, acceptOnline: true, cardNumber: "x", cardHolder: "y" };
    expect(availableMethods(s, { NODE_ENV: "development", PAYMENT_MODE: "sandbox" }, false).online).toBe(false);
    expect(availableMethods(s, { NODE_ENV: "development", PAYMENT_MODE: "sandbox" }, true).online).toBe(true);
  });
});
