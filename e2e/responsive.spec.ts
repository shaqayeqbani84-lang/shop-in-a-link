import { test, expect } from "@playwright/test";
const noOverflow = () => document.documentElement.scrollWidth <= window.innerWidth + 1;
for (const path of ["/", "/login", "/pricing", "/store/sara-craft", "/store/sara-craft/products", "/track"]) {
  test(`بدون اسکرول افقی: ${path}`, async ({ page }) => { await page.goto(path); expect(await page.evaluate(noOverflow)).toBe(true); });
}
test("منوی موبایل صفحه اصلی کار می‌کند", async ({ page, isMobile }) => {
  test.skip(!isMobile, "فقط موبایل");
  await page.goto("/");
  await page.getByRole("button", { name: "باز کردن منو" }).click();
  await expect(page.getByRole("navigation", { name: "منوی موبایل" })).toBeVisible();
});
