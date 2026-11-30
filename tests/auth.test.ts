import { describe, it, expect, beforeAll } from "vitest";
import { registerSchema, loginSchema, resetSchema, username } from "../src/lib/validators";

beforeAll(() => { process.env.AUTH_SECRET = "x".repeat(40); });
const good = { name: "سارا احمدی", phone: "۰۹۱۲۱۱۱۱۱۱۱", password: "Abcdef12", storeTitle: "کرفت سارا", username: "Sara-Craft" };

describe("اعتبارسنجی", () => {
  it("ثبت‌نام معتبر و نرمال‌سازی", () => {
    const r = registerSchema.parse(good);
    expect(r.phone).toBe("09121111111"); expect(r.username).toBe("sara-craft");
  });
  it("رمز ضعیف رد می‌شود", () => { expect(registerSchema.safeParse({ ...good, password: "abcdefgh" }).success).toBe(false); });
  it("نام کاربری رزرو شده رد می‌شود", () => { expect(username.safeParse("admin").success).toBe(false); expect(username.safeParse("a").success).toBe(false); });
  it("ورود و بازیابی", () => {
    expect(loginSchema.safeParse({ phone: "0912", password: "x" }).success).toBe(false);
    expect(resetSchema.safeParse({ token: "short", password: "Abcdef12" }).success).toBe(false);
  });
});

describe("توکن نشست", () => {
  it("امضا و خواندن، و رد توکن خراب", async () => {
    const { signToken, readToken } = await import("../src/lib/token");
    const t = await signToken({ uid: "u1", role: "SELLER" });
    expect(await readToken(t)).toEqual({ uid: "u1", role: "SELLER" });
    expect(await readToken(t + "x")).toBeNull();
    expect(await readToken(undefined)).toBeNull();
  });
});
