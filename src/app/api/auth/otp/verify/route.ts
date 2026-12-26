import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { OTP_MAX_ATTEMPTS, maskPhone, verifyOtpHash } from "@/lib/otp";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { firstError, otpVerifySchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const p = otpVerifySchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const { phone, code } = p.data;
  if (!(await rateLimit(`otpv:ip:${clientIp(req)}`, 20, 15 * 60_000)) || !(await rateLimit(`otpv:phone:${phone}`, 10, 15 * 60_000)))
    return fail("تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);

  const ch = await db.otpChallenge.findFirst({ where: { phone, consumedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!ch) return fail("کد نامعتبر یا منقضی شده است. کد جدید بگیرید.", 400);

  // افزایش اتمیک شمارنده تلاش؛ پس از سقف، کد غیرقابل‌استفاده است
  const inc = await db.otpChallenge.updateMany({ where: { id: ch.id, consumedAt: null, attempts: { lt: OTP_MAX_ATTEMPTS } }, data: { attempts: { increment: 1 } } });
  if (inc.count === 0) return fail("تعداد تلاش‌ها تمام شد. کد جدید بگیرید.", 429);
  if (!verifyOtpHash(getEnv().AUTH_SECRET, phone, code, ch.codeHash)) {
    await audit("OTP_FAILED", req, undefined, { phone: maskPhone(phone) });
    return fail("کد واردشده نادرست است.", 400);
  }
  // مصرف یک‌بار؛ اگر هم‌زمان کسی مصرف کرده باشد count=0 می‌شود
  const used = await db.otpChallenge.updateMany({ where: { id: ch.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (used.count !== 1) return fail("کد قبلاً استفاده شده است.", 400);

  const user = await db.user.upsert({ where: { phone }, update: {}, create: { phone, role: "SELLER" } });
  if (!user.isActive) return fail("حساب شما غیرفعال است.", 403);
  await createSession(user.id, req);
  await audit("LOGIN", req, user.id);
  return ok({ redirect: user.role === "ADMIN" ? "/admin" : "/dashboard" });
}
