import { test, expect } from "@playwright/test";

test("PWA: manifest، سرویس‌ورکر، صفحه آفلاین", async ({ request }) => {
  const m = await request.get("/manifest.webmanifest");
  expect(m.ok()).toBeTruthy();
  const j = await m.json();
  expect(j.display).toBe("standalone"); expect(j.dir).toBe("rtl"); expect(j.icons.length).toBeGreaterThanOrEqual(2);
  const sw = await request.get("/sw.js");
  expect(sw.headers()["cache-control"]).toContain("no-cache");
  const code = await sw.text();
  expect(code).toContain("/_next/static/");
  expect(code).not.toMatch(/caches\.open\([^)]*\)\.then\([^)]*addAll\(\[[^\]]*(api|dashboard|admin)/); // پیش‌کش داده کاربر ممنوع
  expect((await request.get("/offline")).ok()).toBeTruthy();
});
test("هدرهای امنیتی و robots/sitemap", async ({ request }) => {
  const r = await request.get("/");
  const h = r.headers();
  expect(h["x-frame-options"]).toBe("DENY"); expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-powered-by"]).toBeUndefined();
  expect((await request.get("/dashboard")).headers()["x-robots-tag"] ?? (await request.get("/api/health")).headers()["x-robots-tag"]).toContain("noindex");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /dashboard"); expect(robots).toContain("Sitemap:");
  expect((await request.get("/sitemap.xml")).ok()).toBeTruthy();
});
test("API سلامت اطلاعات حساس برنمی‌گرداند", async ({ request }) => {
  const j = await (await request.get("/api/health")).json();
  expect(Object.keys(j).sort()).toEqual(["database", "status"]);
});
test("صفحه‌های عمومی 404 نیستند", async ({ request }) => {
  for (const p of ["/features", "/pricing", "/help", "/support", "/terms", "/privacy", "/track", "/login", "/register"]) expect((await request.get(p)).status(), p).toBe(200);
});
