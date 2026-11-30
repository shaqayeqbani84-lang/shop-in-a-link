import { z } from "zod";
import { toEnDigits } from "./format";

const RESERVED = ["admin", "api", "store", "login", "register", "dashboard", "support", "help", "pricing", "features", "terms", "privacy"];
export const phone = z.string().trim().transform(toEnDigits).refine((v) => /^09\d{9}$/.test(v), "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).");
export const password = z.string().min(8, "رمز عبور حداقل ۸ کاراکتر باشد.").max(72, "رمز عبور خیلی طولانی است.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "رمز عبور باید شامل حرف انگلیسی و عدد باشد.");
export const username = z.string().trim().toLowerCase()
  .regex(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/, "نام کاربری ۳ تا ۳۰ حرف انگلیسی کوچک، عدد یا خط‌تیره باشد.")
  .refine((v) => !RESERVED.includes(v), "این نام کاربری مجاز نیست.");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "نام را وارد کنید.").max(60),
  phone, password,
  storeTitle: z.string().trim().min(2, "نام فروشگاه را وارد کنید.").max(60),
  username,
});
export const loginSchema = z.object({ phone, password: z.string().min(1, "رمز عبور را وارد کنید.") });
export const forgotSchema = z.object({ phone });
export const resetSchema = z.object({ token: z.string().min(20, "لینک بازیابی نامعتبر است."), password });
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "اطلاعات واردشده معتبر نیست.";
