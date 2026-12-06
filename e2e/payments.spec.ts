import { test, expect, request as pwRequest } from "@playwright/test";
import { addProduct, login, placeOrderViaUi } from "./helpers";

// فروشنده seed پلن حرفه‌ای دارد (پرداخت آنلاین مجاز) و فروشگاه sara-craft
test("پرداخت آنلاین آزمایشی: کال‌بک جعلی اثری ندارد، پرداخت واقعی‌شده یک‌بار ثبت می‌شود", async ({ browser, baseURL }) => {
  const sellerPage = await (await browser.newContext()).newPage();
  await login(sellerPage, "09121111111");
  const productId = await addProduct(sellerPage, { stock: 3 });
  const guest = await (await browser.newContext()).newPage();
  const code = await placeOrderViaUi(guest, "sara-craft", productId, "پرداخت آنلاین");
  await expect(guest.getByText("درگاه آزمایشی؛ پرداخت واقعی نیست.")).toBeVisible();
  await guest.getByRole("button", { name: "پرداخت آنلاین" }).click();
  await guest.waitForURL("**/pay/sandbox/SBX*");
  const authority = guest.url().split("/").pop()!;
  const anon = await pwRequest.newContext({ baseURL: baseURL!, maxRedirects: 0 });
  // کال‌بک جعلی بدون تأیید درگاه → «ناموفق»، نه «ok»
  const forged = await anon.get(`/api/pay/callback?Authority=${authority}&Status=OK`);
  expect(forged.headers()["location"]).toContain("pay=failed");
  // پرداخت دوباره از درگاه آزمایشی لازم است (پرداخت ناموفق قابل تلاش مجدد است)
  await guest.goto(`/store/sara-craft/done/${code}`);
  await guest.getByRole("button", { name: "پرداخت آنلاین" }).click();
  await guest.waitForURL("**/pay/sandbox/SBX*");
  await guest.getByRole("button", { name: "پرداخت موفق (آزمایشی)" }).click();
  await guest.waitForURL(/pay=ok/);
  await expect(guest.getByText("پرداخت با موفقیت انجام شد.")).toBeVisible();
  // کال‌بک تکراری ایدمپوتنت
  const again = await anon.get(`/api/pay/callback?Authority=${authority}&Status=OK`);
  expect([302, 307, 308]).toContain(again.status());
  // مبلغ و وضعیت در پنل فروشنده
  await sellerPage.goto("/dashboard/orders");
  await sellerPage.getByRole("link", { name: "جزئیات" }).first().click();
  await expect(sellerPage.getByText("آزمایشی؛ واقعی نیست")).toBeVisible();
  await expect(sellerPage.getByText("پرداخت‌شده")).toBeVisible();
});
test("درگاه آزمایشی فقط در توسعه: مسیر sandbox با authority نامعتبر رد می‌شود", async ({ request }) => {
  expect((await request.post("/api/pay/sandbox", { data: { authority: "bad", result: "ok" } })).status()).toBe(400);
});
