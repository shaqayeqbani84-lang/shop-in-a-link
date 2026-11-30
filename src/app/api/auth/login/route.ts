import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { firstError, loginSchema } from "@/lib/validators";

const DUMMY = bcrypt.hashSync("dummy-password-1", 12);

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const parsed = loginSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(firstError(parsed.error));
  const { phone, password } = parsed.data;
  if (!allow(`login:${clientIp(req)}:${phone}`, 8, 15 * 60_000)) return fail("تعداد تلاش‌ها زیاد است. ۱۵ دقیقه بعد دوباره امتحان کنید.", 429);
  const user = await db.user.findUnique({ where: { phone } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY); // زمان پاسخ برابر
  if (!user || !valid || !user.isActive) {
    await audit("LOGIN_FAILED", req, user?.id);
    return fail("شماره موبایل یا رمز عبور اشتباه است.", 401);
  }
  await createSession({ uid: user.id, role: user.role });
  await audit("LOGIN", req, user.id);
  return ok({ redirect: user.role === "ADMIN" ? "/admin" : "/dashboard" });
}
