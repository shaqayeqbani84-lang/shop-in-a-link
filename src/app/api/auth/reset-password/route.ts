import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { firstError, resetSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!allow(`reset:${clientIp(req)}`, 10, 15 * 60_000)) return fail("تعداد تلاش‌ها زیاد است.", 429);
  const parsed = resetSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(firstError(parsed.error));
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const rec = await db.passwordReset.findUnique({ where: { tokenHash } });
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) return fail("لینک بازیابی نامعتبر یا منقضی شده است.", 400);
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db.$transaction([
    db.user.update({ where: { id: rec.userId }, data: { passwordHash } }),
    db.passwordReset.updateMany({ where: { userId: rec.userId, usedAt: null }, data: { usedAt: new Date() } }),
  ]);
  await audit("PASSWORD_RESET_DONE", req, rec.userId);
  return ok({ message: "رمز عبور تغییر کرد. اکنون وارد شوید.", redirect: "/login" });
}
