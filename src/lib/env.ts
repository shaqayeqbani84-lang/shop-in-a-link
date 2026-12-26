import { createHash } from "node:crypto";
import { z } from "zod";

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().min(1, "DATABASE_URL تنظیم نشده است."),
    AUTH_SECRET: z.string().min(32, "AUTH_SECRET باید حداقل ۳۲ کاراکتر باشد."),
    APP_URL: z.string().url("APP_URL باید یک آدرس معتبر باشد."),
    SMS_PROVIDER: z.enum(["mock"]).default("mock"),
    OTP_DEBUG_SHOW_CODE: z.enum(["true", "false"]).default("false"),
    // نسخه‌ی نمایشی: کد آزمایشی حتی در production روی صفحه نمایش داده می‌شود
    DEMO_MODE: z.enum(["true", "false"]).default("false"),
    STORAGE_PROVIDER: z.enum(["local", "blob"]).default("local"),
    MAX_UPLOAD_MB: z.coerce.number().int().min(1).max(4).default(3), // سقف بدنه درخواست در Vercel حدود ۴٫۵ مگابایت است
    BLOB_READ_WRITE_TOKEN: z.string().optional(),
    ORDER_EXPIRY_HOURS: z.coerce.number().int().min(1).max(720).default(72),
    DISABLE_RATE_LIMIT: z.enum(["true", "false"]).default("false"),
    CRON_SECRET: z.string().min(16).optional(),
    PAYMENT_MODE: z.enum(["sandbox", "live"]).default("sandbox"),
    ZARINPAL_MERCHANT_ID: z.string().optional(),
  })
  .superRefine((e, ctx) => {
    if (e.NODE_ENV === "production" && e.OTP_DEBUG_SHOW_CODE === "true")
      ctx.addIssue({ code: "custom", path: ["OTP_DEBUG_SHOW_CODE"], message: "نمایش کد OTP در production مجاز نیست." });
    if (e.NODE_ENV === "production" && e.STORAGE_PROVIDER === "local")
      ctx.addIssue({ code: "custom", path: ["STORAGE_PROVIDER"], message: "ذخیره محلی در production مجاز نیست." });
    if (e.NODE_ENV === "production" && e.DISABLE_RATE_LIMIT === "true")
      ctx.addIssue({ code: "custom", path: ["DISABLE_RATE_LIMIT"], message: "غیرفعال‌کردن محدودسازی نرخ در production مجاز نیست." });
    if (e.PAYMENT_MODE === "live" && !e.ZARINPAL_MERCHANT_ID)
      ctx.addIssue({ code: "custom", path: ["ZARINPAL_MERCHANT_ID"], message: "در حالت live کد پذیرنده لازم است." });
    if (e.STORAGE_PROVIDER === "blob" && !e.BLOB_READ_WRITE_TOKEN)
      ctx.addIssue({ code: "custom", path: ["BLOB_READ_WRITE_TOKEN"], message: "برای blob این توکن لازم است." });
  });

export type Env = z.infer<typeof envSchema>;
let cached: Env | undefined;
let warned = false;
/** اعتبارسنجی متغیرهای محیطی؛ خطا فقط نام متغیر را می‌گوید، نه مقدار آن را. */
export function getEnv(source: Record<string, string | undefined> = process.env): Env {
  if (source === process.env && cached) return cached;
  // متغیرهای خالی (مثل CRON_SECRET="" در .env.example) یعنی «تنظیم نشده»، نه مقدار نامعتبر
  const clean = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== undefined && v !== ""));
  // فقط توسعه: اگر AUTH_SECRET تنظیم نشده باشد، یک مقدار موقت و ثابت (وابسته به آدرس دیتابیس) استفاده می‌شود تا برنامه بالا بیاید.
  // در production هرگز؛ آنجا AUTH_SECRET اجباری است.
  if (!clean.AUTH_SECRET && (clean.NODE_ENV ?? "development") !== "production") {
    clean.AUTH_SECRET = createHash("sha256").update("dev-only:" + (clean.DATABASE_URL ?? "")).digest("hex");
    if (!warned) { warned = true; console.warn("[dev] AUTH_SECRET تنظیم نشده؛ از مقدار موقت توسعه استفاده می‌شود. برای محیط واقعی حتماً در .env تنظیم کنید."); }
  }
  const r = envSchema.safeParse(clean);
  if (!r.success) throw new Error("پیکربندی نامعتبر: " + r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" | "));
  if (source === process.env) cached = r.data;
  return r.data;
}
