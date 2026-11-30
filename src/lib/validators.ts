import { z } from "zod";
import { toEnDigits } from "./format";

export const phone = z.string().trim().transform(toEnDigits).refine((v) => /^09\d{9}$/.test(v), "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).");
export const otpCode = z.string().trim().transform(toEnDigits).refine((v) => /^\d{6}$/.test(v), "کد تأیید ۶ رقم است.");
export const otpRequestSchema = z.object({ phone });
export const otpVerifySchema = z.object({ phone, code: otpCode });
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "اطلاعات واردشده معتبر نیست.";
