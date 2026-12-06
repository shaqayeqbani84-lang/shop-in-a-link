import { test, expect, request as pwRequest } from "@playwright/test";
import { PNG, addProduct, checkoutBody, customerPhone, newSeller, placeOrderViaUi } from "./helpers";

test("جریان کامل: سفارش مهمان، کارت‌به‌کارت، رسید، تأیید فروشنده، پیگیری", async ({ browser }) => {
  const seller = await newSeller(browser);
  const productId = await addProduct(seller.page, { name: "گردنبند تست", stock: 3 });
  const guest = await (await browser.newContext()).newPage();
  const code = await placeOrderViaUi(guest, seller.username, productId);
  await expect(guest.getByText("4111 1111 1111 1111".replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]))).toBeVisible(); // شماره کارت فروشنده
  // آپلود رسید
  await guest.getByLabel("شماره موبایل ثبت‌شده در سفارش").fill(customerPhone);
  await guest.getByLabel("تصویر رسید", { exact: false }).setInputFiles({ name: "r.png", mimeType: "image/png", buffer: PNG });
  await guest.getByRole("button", { name: "ارسال رسید" }).click();
  await expect(guest.getByText("رسید شما ارسال شد")).toBeVisible();
  // فروشنده می‌بیند و تأیید می‌کند
  await seller.page.goto("/dashboard/orders");
  await seller.page.getByRole("link", { name: "جزئیات" }).first().click();
  await expect(seller.page.getByAltText("رسید پرداخت")).toBeVisible();
  seller.page.on("dialog", (d) => d.accept());
  await seller.page.getByRole("button", { name: "تأیید پرداخت" }).click();
  await expect(seller.page.getByText("در حال بررسی").first()).toBeVisible();
  // پیگیری مشتری
  await guest.goto("/track");
  await guest.getByLabel("کد پیگیری").fill(code);
  await guest.getByLabel("شماره موبایل ثبت‌شده در سفارش").fill(customerPhone);
  await guest.getByRole("button", { name: "مشاهده وضعیت" }).click();
  await expect(guest.getByText("وضعیت فعلی")).toContainText("در حال بررسی");
  // پیگیری با شماره اشتباه نتیجه نمی‌دهد
  await guest.getByLabel("شماره موبایل ثبت‌شده در سفارش").fill("09999999999");
  await guest.getByRole("button", { name: "مشاهده وضعیت" }).click();
  await expect(guest.getByRole("alert")).toContainText("پیدا نشد");
});
test("فروش بیش از موجودی ممکن نیست: دو خرید هم‌زمان، یکی موفق و یکی ۴۰۹", async ({ browser }) => {
  const seller = await newSeller(browser);
  const productId = await addProduct(seller.page, { stock: 1 });
  const baseURL = test.info().project.use.baseURL!;
  const buy = async () => {
    const c = await pwRequest.newContext({ baseURL });
    expect((await c.post(`/api/store/${seller.username}/cart/items`, { data: { productId, quantity: 1 } })).ok()).toBeTruthy();
    return (await c.post(`/api/store/${seller.username}/checkout`, { data: checkoutBody("CARD_TO_CARD") })).status();
  };
  const statuses = (await Promise.all([buy(), buy()])).sort();
  expect(statuses).toEqual([200, 409]);
});
test("ثبت مجدد با همان کلید (idempotency) سفارش دوم نمی‌سازد", async ({ browser }) => {
  const seller = await newSeller(browser);
  const productId = await addProduct(seller.page, { stock: 5 });
  const c = await pwRequest.newContext({ baseURL: test.info().project.use.baseURL! });
  await c.post(`/api/store/${seller.username}/cart/items`, { data: { productId, quantity: 1 } });
  const key = crypto.randomUUID();
  const r1 = await (await c.post(`/api/store/${seller.username}/checkout`, { data: checkoutBody("CARD_TO_CARD", key) })).json();
  const r2 = await (await c.post(`/api/store/${seller.username}/checkout`, { data: checkoutBody("CARD_TO_CARD", key) })).json();
  expect(r2.code).toBe(r1.code);
});
test("لغو سفارش موجودی را برمی‌گرداند و قیمت سمت کلاینت اثری ندارد", async ({ browser }) => {
  const seller = await newSeller(browser);
  const productId = await addProduct(seller.page, { stock: 2, priceToman: 40000 });
  const c = await pwRequest.newContext({ baseURL: test.info().project.use.baseURL! });
  await c.post(`/api/store/${seller.username}/cart/items`, { data: { productId, quantity: 2, priceToman: 1 } }); // فیلد اضافی نادیده گرفته می‌شود
  expect((await c.post(`/api/store/${seller.username}/checkout`, { data: checkoutBody("CARD_TO_CARD") })).ok()).toBeTruthy();
  const out = await c.post(`/api/store/${seller.username}/cart/items`, { data: { productId, quantity: 1 } });
  expect(out.status()).toBe(409); // موجودی صفر
  await seller.page.goto("/dashboard/orders");
  await seller.page.getByRole("link", { name: "جزئیات" }).first().click();
  await expect(seller.page.getByText("۸۰٬۰۰۰ تومان").first()).toBeVisible(); // ۲×۴۰٬۰۰۰ از دیتابیس
  seller.page.on("dialog", (d) => d.accept());
  await seller.page.getByRole("button", { name: "لغو شده" }).click();
  await expect(seller.page.getByText("لغو شده").first()).toBeVisible();
  expect((await c.post(`/api/store/${seller.username}/cart/items`, { data: { productId, quantity: 2 } })).ok()).toBeTruthy(); // موجودی برگشته
});
