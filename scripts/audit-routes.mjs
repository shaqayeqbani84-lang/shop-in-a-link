#!/usr/bin/env node
// بررسی ایستای امنیتی (بدون وابستگی). نتیجه «ابزار کمکی» است و جای بازبینی انسانی و تست نفوذ را نمی‌گیرد.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const src = join(root, "src");
const files = walk(src);
const problems = [];
const notes = [];
const rel = (f) => relative(root, f).replaceAll("\\", "/");

// ---- ۱) مسیرهای API ----
const GUARDS = ["apiSeller(", "apiSellerStore(", "apiAdmin(", "sameOrigin("];
const PUBLIC_GET = new Set(["src/app/api/health/route.ts", "src/app/api/media/[...key]/route.ts", "src/app/api/pay/callback/route.ts", "src/app/api/cron/subscriptions/route.ts"]);
const SECRET_GUARDED = new Set(["src/app/api/cron/subscriptions/route.ts"]);
const routes = files.filter((f) => f.endsWith("/route.ts") && f.includes("/api/"));
const matrix = [];
for (const f of routes) {
  const r = rel(f), s = readFileSync(f, "utf8");
  const methods = [...s.matchAll(/export async function (GET|POST|PATCH|PUT|DELETE)\b/g)].map((m) => m[1]);
  const mutating = methods.filter((m) => m !== "GET");
  const guarded = GUARDS.some((g) => s.includes(g));
  const auth = /apiSeller|apiSellerStore|apiAdmin|getSessionUser/.test(s) ? (s.includes("apiAdmin") ? "ADMIN" : "SELLER") : SECRET_GUARDED.has(r) ? "CRON_SECRET" : "public";
  const limited = s.includes("rateLimit(");
  matrix.push({ route: r.replace("src/app", ""), methods: methods.join(","), auth, limited });
  if (mutating.length && !guarded) problems.push(`${r}: متد تغییردهنده (${mutating}) بدون sameOrigin/guard`);
  if (methods.includes("GET") && !PUBLIC_GET.has(r) && auth === "public") problems.push(`${r}: GET عمومی که در فهرست مجاز نیست`);
  if (r.includes("/api/seller/") && auth !== "SELLER") problems.push(`${r}: مسیر seller بدون احراز فروشنده`);
  if (r.includes("/api/admin/") && auth !== "ADMIN") problems.push(`${r}: مسیر admin بدون apiAdmin`);
  if (r.includes("/api/seller/") && /db\.\w+\.(update|updateMany|delete|deleteMany|findFirst|create|createMany)\(/.test(s) && !/storeId|store\.id|userId|ownerId|c\.user\.id/.test(s))
    problems.push(`${r}: کوئری دیتابیس بدون محدودسازی مالکیت (storeId/userId) — ممکن است IDOR باشد`);
  if (mutating.length && auth === "public" && !limited && !r.includes("/api/pay/sandbox")) notes.push(`${r}: مسیر عمومی تغییردهنده بدون rateLimit`);
}
// ---- ۲) صفحه‌های پنل ----
for (const f of files.filter((f) => /src\/app\/(dashboard|admin)\/.*page\.tsx$/.test(f.replaceAll("\\", "/")))) {
  const r = rel(f), s = readFileSync(f, "utf8");
  if (!/requireUser|requireSeller/.test(s)) problems.push(`${r}: صفحه پنل بدون requireUser/requireSeller`);
  if (r.includes("/admin/") && !s.includes('requireUser(["ADMIN"])')) problems.push(`${r}: صفحه ادمین بدون نقش ADMIN`);
  if (r.includes("/dashboard/") && /db\.(order|product|category|payment|notification)\.\w+\(/.test(s) && !/storeId|store\.id|userId|ownerId/.test(s)) problems.push(`${r}: کوئری پنل بدون محدودسازی مالکیت`);
}
// ---- ۳) الگوهای خطرناک ----
for (const f of files) {
  const r = rel(f), s = readFileSync(f, "utf8");
  if (/dangerouslySetInnerHTML/.test(s)) problems.push(`${r}: dangerouslySetInnerHTML`);
  if (/\beval\(|new Function\(/.test(s)) problems.push(`${r}: eval/new Function`);
  if (/\$queryRawUnsafe|\$executeRawUnsafe/.test(s)) problems.push(`${r}: raw SQL ناامن`);
  if (/process\.env\.(AUTH_SECRET|ZARINPAL|BLOB|CRON_SECRET|DATABASE_URL)/.test(s) && !r.endsWith("lib/env.ts")) problems.push(`${r}: خواندن مستقیم کلید محرمانه از process.env (از getEnv استفاده کنید)`);
  if (/console\.(log|info)\(/.test(s)) notes.push(`${r}: console.log باقی مانده`);
  if (/target="_blank"/.test(s) && !/rel="noopener noreferrer"/.test(s)) problems.push(`${r}: target=_blank بدون noopener`);
}
if (readdirSync(root).includes(".env")) problems.push(".env در ریشه پروژه وجود دارد (نباید کامیت شود)");

console.log("\nماتریس مسیرهای API");
console.table(matrix);
if (notes.length) console.log("\nیادداشت‌ها (غیرمسدودکننده):\n- " + [...new Set(notes)].join("\n- "));
if (problems.length) { console.error("\nمشکلات:\n- " + problems.join("\n- ")); process.exit(1); }
console.log("\nهیچ مشکل ایستایی پیدا نشد (این فقط یک بررسی heuristic است).");
