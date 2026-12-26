import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { OTP_RESEND_MS, OTP_TTL_MS, generateOtp, hashOtp, maskPhone, shouldExposeOtp } from "@/lib/otp";
import { rateLimit } from "@/lib/rate-limit";
import { getSmsProvider } from "@/lib/sms";
import { firstError, otpRequestSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const p = otpRequestSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const { phone } = p.data;
  const env = getEnv();
  const ip = clientIp(req);
  if (!(await rateLimit(`otp:ip:${ip}`, 10, 15 * 60_000)) || !(await rateLimit(`otp:phone:${phone}`, 3, 10 * 60_000)))
    return fail("تعداد درخواست‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);

  const last = await db.otpChallenge.findFirst({ where: { phone, consumedAt: null }, orderBy: { createdAt: "desc" } });
  if (last && Date.now() - last.createdAt.getTime() < OTP_RESEND_MS) return fail("برای دریافت کد جدید کمی صبر کنید (۶۰ ثانیه).", 429);

  const code = generateOtp();
  await db.$transaction([
    db.otpChallenge.updateMany({ where: { phone, consumedAt: null }, data: { consumedAt: new Date() } }),
    db.otpChallenge.create({ data: { phone, codeHash: hashOtp(env.AUTH_SECRET, phone, code), expiresAt: new Date(Date.now() + OTP_TTL_MS), ip } }),
  ]);
  try { await getSmsProvider().send(phone, `کد ورود شما به Shop-in-a-Link: ${code}`); }
  catch { return fail("ارسال پیامک ناموفق بود. دوباره تلاش کنید.", 502); }
  await audit("OTP_REQUESTED", req, undefined, { phone: maskPhone(phone) });
  // پاسخ برای شماره‌ی ثبت‌شده و ثبت‌نشده یکسان است (جلوگیری از شناسایی کاربران).
  // کد حساب مدیر هیچ‌وقت در production نمایش داده نمی‌شود
  const isAdmin = env.NODE_ENV === "production" && (await db.user.findUnique({ where: { phone }, select: { role: true } }))?.role === "ADMIN";
  return ok(shouldExposeOtp(env) && (!isAdmin || phone === process.env.DEMO_ADMIN_PHONE) ? { debugCode: code } : env.NODE_ENV !== "production" ? { debugOff: true } : {}); // debugOff فقط خارج از production (راهنمای توسعه‌دهنده)
}
