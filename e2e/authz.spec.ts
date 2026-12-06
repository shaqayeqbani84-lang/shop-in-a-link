import { test, expect } from "@playwright/test";
import { addProduct, newSeller, login, rndPhone } from "./helpers";

const body = { name: "x محصول", description: "", priceToman: 50000, stock: 1, isActive: true, variants: [] };
test("API بدون ورود 401 و با Origin بیگانه 403 می‌دهد", async ({ request }) => {
  expect((await request.post("/api/seller/products", { data: body })).status()).toBe(401);
  expect((await request.post("/api/admin/toggle", { data: {} })).status()).toBe(401);
  const evil = await request.post("/api/auth/otp/request", { data: { phone: "09121111111" }, headers: { Origin: "https://evil.example" } });
  expect(evil.status()).toBe(403);
});
test("فروشنده B به محصول، رسید و سفارش فروشنده A دسترسی ندارد", async ({ browser }) => {
  const a = await newSeller(browser);
  const id = await addProduct(a.page);
  const b = await newSeller(browser);
  // صفحه ویرایش
  await b.page.goto(`/dashboard/products/${id}`);
  await expect(b.page.getByText("صفحه پیدا نشد")).toBeVisible();
  // API ویرایش/حذف
  expect((await b.page.request.patch(`/api/seller/products/${id}`, { data: body })).status()).toBe(404);
  expect((await b.page.request.delete(`/api/seller/products/${id}`)).status()).toBe(404);
  expect((await b.page.request.post(`/api/seller/products/${id}/images`, { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: Buffer.from("x") } } })).status()).toBe(404);
  expect((await b.page.request.get(`/api/seller/payments/${id}/receipt`)).status()).toBe(404);
  // محصول هنوز برای A سالم است
  await a.page.goto(`/dashboard/products/${id}`);
  await expect(a.page.getByLabel("نام محصول")).toHaveValue("محصول آزمایشی");
  await a.ctx.close(); await b.ctx.close();
});
test("فروشنده به پنل و API ادمین دسترسی ندارد", async ({ page }) => {
  await login(page, rndPhone());
  await page.goto("/admin");
  await expect(page.getByText("صفحه پیدا نشد")).toBeVisible();
  expect((await page.request.post("/api/admin/toggle", { data: { entity: "user", id: "x", isActive: false } })).status()).toBe(403);
});
test("مدیر (seed) به پنل ادمین وارد می‌شود", async ({ page }) => {
  await login(page, "09120000000").catch(() => {});
  await page.goto("/admin");
  await expect(page.getByText("داشبورد مدیریت")).toBeVisible();
});
