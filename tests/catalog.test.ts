import { describe, it, expect } from "vitest";
import { sniffImage } from "../src/lib/image";
import { parseMoney, slugify } from "../src/lib/format";
import { productSchema, storeCreateSchema, categorySchema } from "../src/lib/validators";
import { getEnv } from "../src/lib/env";

const bytes = (...a: number[]) => new Uint8Array([...a, ...new Array(20).fill(0)]);
describe("تشخیص نوع تصویر", () => {
  it("JPG/PNG/WebP پذیرفته می‌شود", () => {
    expect(sniffImage(bytes(0xff, 0xd8, 0xff, 0xe0))?.ext).toBe("jpg");
    expect(sniffImage(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))?.ext).toBe("png");
    const webp = new Uint8Array(20); webp.set([0x52, 0x49, 0x46, 0x46], 0); webp.set([0x57, 0x45, 0x42, 0x50], 8);
    expect(sniffImage(webp)?.ext).toBe("webp");
  });
  it("SVG، HTML، GIF و فایل خالی رد می‌شوند", () => {
    const enc = (s: string) => new TextEncoder().encode(s.padEnd(20, " "));
    expect(sniffImage(enc("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))).toBeNull();
    expect(sniffImage(enc("<html><script>alert(1)</script>"))).toBeNull();
    expect(sniffImage(enc("GIF89a"))).toBeNull();
    expect(sniffImage(new Uint8Array(0))).toBeNull();
  });
});
describe("ابزارها", () => {
  it("parseMoney", () => { expect(parseMoney("۱٬۲۵۰٬۰۰۰")).toBe(1250000); expect(parseMoney("12,500")).toBe(12500); expect(parseMoney("abc")).toBeNull(); expect(parseMoney("")).toBeNull(); });
  it("slugify", () => { expect(slugify("گردنبند  نقره")).toBe("گردنبند-نقره"); expect(slugify("Hello World!")).toBe("hello-world"); expect(slugify("!!!")).toBe("cat"); });
});
describe("اعتبارسنجی کاتالوگ", () => {
  const base = { name: "گردنبند", description: "", priceToman: 890000, stock: 5, isActive: true, variants: [] };
  it("محصول معتبر", () => { expect(productSchema.safeParse(base).success).toBe(true); });
  it("قیمت تخفیف باید کمتر باشد", () => { expect(productSchema.safeParse({ ...base, salePriceToman: 900000 }).success).toBe(false); expect(productSchema.safeParse({ ...base, salePriceToman: 700000 }).success).toBe(true); });
  it("قیمت نامعتبر/منفی/عدد نبودن", () => {
    expect(productSchema.safeParse({ ...base, priceToman: null }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, priceToman: 10 }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, stock: -1 }).success).toBe(false);
  });
  it("تنوع بدون رنگ و سایز رد می‌شود و سقف ۲۰", () => {
    expect(productSchema.safeParse({ ...base, variants: [{ extraPriceToman: 0, stock: 1 }] }).success).toBe(false);
    const v = { color: "قرمز", extraPriceToman: 0, stock: 1 };
    expect(productSchema.safeParse({ ...base, variants: Array(21).fill(v) }).success).toBe(false);
  });
  it("نام کاربری فروشگاه", () => {
    const d = { title: "کرفت", username: "Sara-Craft" };
    expect(storeCreateSchema.parse(d).username).toBe("sara-craft");
    expect(storeCreateSchema.safeParse({ ...d, username: "admin" }).success).toBe(false);
    expect(storeCreateSchema.safeParse({ ...d, username: "a" }).success).toBe(false);
    expect(storeCreateSchema.safeParse({ ...d, username: "-bad-" }).success).toBe(false);
  });
  it("دسته", () => { expect(categorySchema.safeParse({ name: "a" }).success).toBe(false); });
});
describe("env ذخیره‌سازی", () => {
  const b = { DATABASE_URL: "postgresql://x", APP_URL: "http://localhost:3000", AUTH_SECRET: "a".repeat(32) };
  it("local در production رد می‌شود", () => { expect(() => getEnv({ ...b, NODE_ENV: "production", STORAGE_PROVIDER: "local" })).toThrow(/STORAGE_PROVIDER/); });
  it("blob بدون توکن رد می‌شود و با توکن پذیرفته", () => {
    expect(() => getEnv({ ...b, NODE_ENV: "production", STORAGE_PROVIDER: "blob" })).toThrow(/BLOB_READ_WRITE_TOKEN/);
    expect(getEnv({ ...b, NODE_ENV: "production", STORAGE_PROVIDER: "blob", BLOB_READ_WRITE_TOKEN: "t" }).MAX_UPLOAD_MB).toBe(3);
  });
  it("سقف آپلود ۴ مگابایت", () => { expect(() => getEnv({ ...b, MAX_UPLOAD_MB: "10" })).toThrow(); });
});
