import { defineConfig, devices } from "@playwright/test";
const external = process.env.E2E_BASE_URL;
export default defineConfig({
  testDir: "./e2e",
  workers: 1, // دیتابیس مشترک؛ تست‌ها ترتیبی اجرا می‌شوند
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: external ?? "http://localhost:3000", trace: "retain-on-failure", locale: "fa-IR", timezoneId: "Asia/Tehran" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 5"] }, testMatch: /(responsive|a11y)\.spec\.ts/ },
  ],
  // E2E در حالت توسعه اجرا می‌شود چون نمایش کد OTP در production عمداً ممنوع است.
  webServer: external ? undefined : { command: "npm run dev", url: "http://localhost:3000/api/health", reuseExistingServer: !process.env.CI, timeout: 180_000,
    env: { OTP_DEBUG_SHOW_CODE: "true", DISABLE_RATE_LIMIT: "true", PAYMENT_MODE: "sandbox" } },
});
