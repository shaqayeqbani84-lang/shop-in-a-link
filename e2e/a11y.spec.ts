import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

for (const path of ["/", "/login", "/features", "/pricing", "/track", "/store/sara-craft", "/store/sara-craft/products"]) {
  test(`دسترس‌پذیری ${path}: بدون نقض جدی/بحرانی axe`, async ({ page }) => {
    await page.goto(path);
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}
