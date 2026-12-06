import { test, expect } from "@playwright/test";
import { login, rndPhone } from "./helpers";

test("مسیرهای پنل بدون ورود به صفحه ورود می‌روند", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
});
test("ورود با OTP، دیدن داشبورد و خروج", async ({ page }) => {
  await login(page, rndPhone());
  await expect(page.getByText("فروشگاه خود را بسازید")).toBeVisible();
  await page.getByRole("button", { name: "خروج" }).click();
  await page.waitForURL("**/");
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});
test("کد نادرست رد می‌شود و کد درست بعد از آن همچنان کار می‌کند", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("شماره موبایل").fill(rndPhone());
  await page.getByRole("button", { name: "ارسال کد تأیید" }).click();
  const hint = page.getByText("کد آزمایشی");
  const code = (await hint.textContent())!.match(/\d{6}/)![0];
  await page.getByLabel("کد تأیید").fill(code === "000000" ? "111111" : "000000");
  await page.getByRole("button", { name: "تأیید و ورود" }).click();
  await expect(page.getByRole("alert")).toContainText("نادرست");
  await page.getByLabel("کد تأیید").fill(code);
  await page.getByRole("button", { name: "تأیید و ورود" }).click();
  await page.waitForURL("**/dashboard");
});
test("کوکی نشست HttpOnly است", async ({ page, context }) => {
  await login(page, rndPhone());
  const c = (await context.cookies()).find((x) => x.name.includes("sil_session"));
  expect(c?.httpOnly).toBe(true);
  expect(c?.sameSite).toBe("Lax");
});
