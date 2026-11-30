import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { firstError, forgotSchema } from "@/lib/validators";

const MSG = "اگر این شماره ثبت شده باشد، لینک بازیابی برای آن ارسال می‌شود.";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!allow(`forgot:${clientIp(req)}`, 5, 15 * 60_000)) return fail("تعداد درخواست‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  const parsed = forgotSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(firstError(parsed.error));
  const user = await db.user.findUnique({ where: { phone: parsed.data.phone } });
  if (user && user.isActive) {
    const token = randomBytes(32).toString("hex");
    await db.passwordReset.create({
      data: { userId: user.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 30 * 60_000) },
    });
    await audit("PASSWORD_RESET_REQUESTED", req, user.id);
    // TODO: ارسال پیامک با سرویس واقعی. تا آن زمان فقط در حالت توسعه در کنسول چاپ می‌شود.
    if (process.env.NODE_ENV !== "production") console.log(`[DEV] لینک بازیابی: ${process.env.APP_URL}/reset-password?token=${token}`);
  }
  return ok({ message: MSG });
}
