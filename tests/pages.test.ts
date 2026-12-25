import { describe, it, expect } from "vitest";
import { THEMES, THEME_KEYS, themeVars } from "../src/lib/theme";
import { getShippingMethods, shippingMethodSchema } from "../src/lib/shipping";
import { cartItemUpdateSchema, checkoutSchema, storeUpdateSchema, toggleSchema, usernameChangeSchema } from "../src/lib/validators";

describe("رنگ‌بندی ویترین", () => {
  it("همه پالت‌ها پنج متغیر RGB سه‌تایی دارند", () => {
    for (const k of THEME_KEYS) { const v = THEMES[k].vars; expect(Object.keys(v).sort()).toEqual(["--clay-400", "--clay-500", "--cocoa-700", "--cocoa-800", "--cocoa-900"]); for (const x of Object.values(v)) expect(x).toMatch(/^\d{1,3} \d{1,3} \d{1,3}$/); }
  });
  it("مقدار نامعتبر به قهوه‌ای برمی‌گردد", () => { expect(themeVars("hack; color:red")).toEqual(THEMES.brown.vars); expect(themeVars(null)).toEqual(THEMES.brown.vars); expect(themeVars("rose")).toEqual(THEMES.rose.vars); });
});
describe("روش‌های ارسال", () => {
  it("بدون تعریف: یک روش پیش‌فرض با هزینه ثابت", () => { expect(getShippingMethods({ shippingFeeToman: 50000, shippingMethods: [] })).toEqual([{ id: "default", name: "ارسال", feeToman: 50000 }]); });
  it("موارد نامعتبر نادیده گرفته می‌شوند", () => {
    const m = getShippingMethods({ shippingFeeToman: 0, shippingMethods: [{ id: "post", name: "پست", feeToman: 60000 }, { id: "BAD ID", name: "x", feeToman: -1 }, "junk"] });
    expect(m).toEqual([{ id: "post", name: "پست", feeToman: 60000 }]);
  });
  it("اعتبارسنجی", () => { expect(shippingMethodSchema.safeParse({ id: "a", name: "پ", feeToman: 0 }).success).toBe(false); expect(shippingMethodSchema.safeParse({ id: "a", name: "پیک", feeToman: 1.5 }).success).toBe(false); });
});
describe("اعتبارسنجی صفحه‌های جدید", () => {
  const base = { title: "فروشگاه من" };
  it("تنظیمات فروشگاه", () => {
    expect(storeUpdateSchema.safeParse({ ...base, themeColor: "rose", contactPhone: "۰۲۱۱۲۳۴۵۶۷۸", contactEmail: "a@b.co", shippingMethods: [{ id: "p", name: "پست", feeToman: 0 }] }).success).toBe(true);
    expect(storeUpdateSchema.safeParse({ ...base, themeColor: "neon" }).success).toBe(false);
    expect(storeUpdateSchema.safeParse({ ...base, contactEmail: "nope" }).success).toBe(false);
    expect(storeUpdateSchema.safeParse({ ...base, shippingMethods: Array(4).fill({ id: "p", name: "پست", feeToman: 0 }) }).success).toBe(false);
    expect(storeUpdateSchema.parse({ ...base, contactPhone: "" }).contactPhone).toBe("");
  });
  it("تغییر آدرس فروشگاه", () => { expect(usernameChangeSchema.parse({ username: "New-Shop" }).username).toBe("new-shop"); expect(usernameChangeSchema.safeParse({ username: "admin" }).success).toBe(false); });
  it("سبد: تغییر رنگ/سایز یا تعداد؛ خالی رد می‌شود", () => {
    expect(cartItemUpdateSchema.safeParse({}).success).toBe(false);
    expect(cartItemUpdateSchema.safeParse({ variantId: "v1" }).success).toBe(true);
    expect(cartItemUpdateSchema.safeParse({ quantity: 21 }).success).toBe(false);
  });
  it("تسویه: روش ارسال اختیاری و toggle ویژه‌سازی فروشگاه", () => {
    const good = { fullName: "مریم احمدی", phone: "09121234567", province: "تهران", city: "تهران", postalCode: "1234567890", line: "خیابان آزادی، پلاک ۱۲", paymentMethod: "CARD_TO_CARD", idempotencyKey: "a".repeat(20) };
    expect(checkoutSchema.safeParse({ ...good, shippingId: "post" }).success).toBe(true);
    expect(checkoutSchema.safeParse(good).success).toBe(true);
    expect(toggleSchema.safeParse({ entity: "storeFeatured", id: "x", isActive: true }).success).toBe(true);
  });
});
