import { describe, it, expect } from "vitest";
import { ORDER_STATUSES, canTransition, nextStatuses, timelineIndex } from "../src/lib/order-status";
import { availableStock, unitPrice, variantLabel } from "../src/lib/pricing";
import { generateOrderCode } from "../src/lib/order-code";
import { cartItemSchema, checkoutSchema, trackSchema } from "../src/lib/validators";

describe("وضعیت سفارش", () => {
  it("وضعیت‌های نهایی مسیر خروج ندارند", () => { expect(nextStatuses("DELIVERED")).toEqual([]); expect(nextStatuses("CANCELLED")).toEqual([]); });
  it("پرش و برگشت غیرمجاز رد می‌شود", () => {
    expect(canTransition("NEW", "SHIPPED")).toBe(false);
    expect(canTransition("CONFIRMED", "NEW")).toBe(false);
    expect(canTransition("SHIPPED", "CANCELLED")).toBe(false);
    expect(canTransition("DELIVERED", "CANCELLED")).toBe(false);
    // عبور از مرحله پرداخت فقط با تأیید پرداخت
    expect(canTransition("AWAITING_PAYMENT", "REVIEWING")).toBe(false);
    expect(canTransition("AWAITING_PAYMENT_REVIEW", "REVIEWING")).toBe(false);
  });
  it("مسیر عادی مجاز است", () => {
    const path = ["REVIEWING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"] as const;
    for (let i = 0; i < path.length - 1; i++) expect(canTransition(path[i], path[i + 1])).toBe(true);
  });
  it("هر وضعیت در خط زمانی نگاشت دارد", () => { for (const s of ORDER_STATUSES) expect(typeof timelineIndex(s)).toBe("number"); expect(timelineIndex("CANCELLED")).toBe(-1); });
});
describe("قیمت‌گذاری", () => {
  it("قیمت تخفیفی و افزایش تنوع", () => {
    expect(unitPrice({ priceToman: 100000, salePriceToman: null })).toBe(100000);
    expect(unitPrice({ priceToman: 100000, salePriceToman: 80000 })).toBe(80000);
    expect(unitPrice({ priceToman: 100000, salePriceToman: 80000 }, { extraPriceToman: 5000 })).toBe(85000);
  });
  it("موجودی و برچسب تنوع", () => {
    expect(availableStock({ stock: 5 }, { stock: 3 })).toBe(3); expect(availableStock({ stock: 2 }, { stock: 9 })).toBe(2); expect(availableStock({ stock: 4 })).toBe(4);
    expect(variantLabel({ color: "قرمز", size: "M" })).toBe("قرمز / M"); expect(variantLabel({ color: null, size: "L" })).toBe("L");
  });
});
describe("کد سفارش", () => {
  it("قالب و یکتایی نسبی", () => {
    const set = new Set<string>();
    for (let i = 0; i < 500; i++) { const c = generateOrderCode(); expect(c).toMatch(/^SL-[A-HJKMNP-Z2-9]{8}$/); set.add(c); }
    expect(set.size).toBe(500);
  });
});
describe("اعتبارسنجی سفارش", () => {
  const good = { fullName: "مریم احمدی", phone: "۰۹۱۲۱۱۱۱۱۱۱", province: "تهران", city: "تهران", postalCode: "۱۲۳۴۵۶۷۸۹۰", line: "خیابان آزادی، پلاک ۱۲", paymentMethod: "CARD_TO_CARD", idempotencyKey: "a".repeat(20) };
  it("معتبر و نرمال‌سازی", () => { const r = checkoutSchema.parse(good); expect(r.phone).toBe("09121111111"); expect(r.postalCode).toBe("1234567890"); });
  it("کد پستی، روش پرداخت و نشانی نامعتبر", () => {
    expect(checkoutSchema.safeParse({ ...good, postalCode: "123" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...good, paymentMethod: "CASH" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...good, line: "ab" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...good, idempotencyKey: "short" }).success).toBe(false);
  });
  it("سبد و پیگیری", () => {
    expect(cartItemSchema.safeParse({ productId: "x", quantity: 0 }).success).toBe(false);
    expect(cartItemSchema.safeParse({ productId: "x", quantity: 21 }).success).toBe(false);
    expect(trackSchema.parse({ code: "sl-abcd2345", phone: "09121111111" }).code).toBe("SL-ABCD2345");
    expect(trackSchema.safeParse({ code: "SL-12", phone: "09121111111" }).success).toBe(false);
  });
});
