import { expect, type Browser, type Page } from "@playwright/test";

export const rndPhone = () => "09" + String(Math.floor(100000000 + Math.random() * 899999999));
export const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const ADDRESS = { fullName: "مریم احمدی", phone: "09121234567", province: "تهران", city: "تهران", postalCode: "1234567890", line: "خیابان آزادی، پلاک ۱۲" };

export async function login(page: Page, phone: string) {
  await page.goto("/login");
  await page.getByLabel("شماره موبایل").fill(phone);
  await page.getByRole("button", { name: "ارسال کد تأیید" }).click();
  const hint = page.getByText("کد آزمایشی");
  await expect(hint).toBeVisible();
  const code = (await hint.textContent())!.match(/\d{6}/)![0];
  await page.getByLabel("کد تأیید").fill(code);
  await page.getByRole("button", { name: "تأیید و ورود" }).click();
  await page.waitForURL("**/dashboard");
}

/** فروشنده جدید با فروشگاه (پلن رایگان) و کارت‌به‌کارت فعال */
export async function newSeller(browser: Browser) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await login(page, rndPhone());
  const username = "e2e-" + Math.random().toString(36).slice(2, 8);
  await page.getByLabel("نام فروشگاه", { exact: true }).fill("فروشگاه آزمایشی");
  await page.getByLabel("نام کاربری (آدرس فروشگاه)").fill(username);
  await page.getByRole("button", { name: "ساخت فروشگاه" }).click();
  await expect(page.getByRole("link", { name: "افزودن محصول" }).first()).toBeVisible();
  const r = await page.request.patch("/api/seller/payments-settings", { data: { acceptCard: true, acceptOnline: true, cardNumber: "4111111111111111", cardHolder: "سارا احمدی" } });
  expect(r.ok()).toBeTruthy();
  return { ctx, page, username };
}
export async function addProduct(page: Page, over: Record<string, unknown> = {}) {
  const r = await page.request.post("/api/seller/products", { data: { name: "محصول آزمایشی", description: "", priceToman: 50000, stock: 5, isActive: true, variants: [], ...over } });
  expect(r.ok(), await r.text()).toBeTruthy();
  return (await r.json()).id as string;
}
export const checkoutBody = (paymentMethod: "CARD_TO_CARD" | "ONLINE", key = crypto.randomUUID()) => ({ ...ADDRESS, paymentMethod, idempotencyKey: key });

/** مشتری مهمان: محصول را به سبد می‌افزاید و سفارش ثبت می‌کند؛ کد سفارش را برمی‌گرداند. */
export async function placeOrderViaUi(page: Page, username: string, productId: string, method: "کارت‌به‌کارت" | "پرداخت آنلاین" = "کارت‌به‌کارت") {
  await page.goto(`/store/${username}/p/${productId}`);
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  await expect(page.getByRole("link", { name: "مشاهده سبد خرید" })).toBeVisible();
  await page.goto(`/store/${username}/cart`);
  await page.getByRole("link", { name: "تسویه حساب" }).click();
  await page.getByLabel("نام و نام خانوادگی").fill(ADDRESS.fullName);
  await page.getByLabel("شماره موبایل", { exact: true }).fill(ADDRESS.phone);
  await page.getByLabel("استان", { exact: true }).fill(ADDRESS.province);
  await page.getByLabel("شهر", { exact: true }).fill(ADDRESS.city);
  await page.getByLabel("کد پستی", { exact: true }).fill(ADDRESS.postalCode);
  await page.getByLabel("نشانی کامل").fill(ADDRESS.line);
  await page.getByLabel(method).check();
  await page.getByRole("button", { name: "ثبت سفارش" }).click();
  await page.waitForURL("**/done/**");
  return (await page.getByText(/SL-[A-Z0-9]{8}/).first().textContent())!.match(/SL-[A-Z0-9]{8}/)![0];
}
export const customerPhone = ADDRESS.phone;
