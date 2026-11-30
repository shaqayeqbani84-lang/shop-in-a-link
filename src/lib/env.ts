import { z } from "zod";

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().min(1, "DATABASE_URL تنظیم نشده است."),
    AUTH_SECRET: z.string().min(32, "AUTH_SECRET باید حداقل ۳۲ کاراکتر باشد."),
    APP_URL: z.string().url("APP_URL باید یک آدرس معتبر باشد."),
    SMS_PROVIDER: z.enum(["mock"]).default("mock"),
    OTP_DEBUG_SHOW_CODE: z.enum(["true", "false"]).default("false"),
  })
  .refine((e) => !(e.NODE_ENV === "production" && e.OTP_DEBUG_SHOW_CODE === "true"), {
    message: "نمایش کد OTP در production مجاز نیست.",
    path: ["OTP_DEBUG_SHOW_CODE"],
  });

export type Env = z.infer<typeof envSchema>;
let cached: Env | undefined;
/** اعتبارسنجی متغیرهای محیطی؛ خطا فقط نام متغیر را می‌گوید، نه مقدار آن را. */
export function getEnv(source: Record<string, string | undefined> = process.env): Env {
  if (source === process.env && cached) return cached;
  const r = envSchema.safeParse(source);
  if (!r.success) throw new Error("پیکربندی نامعتبر: " + r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" | "));
  if (source === process.env) cached = r.data;
  return r.data;
}
