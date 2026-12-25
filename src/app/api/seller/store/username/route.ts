import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { audit, fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { firstError, usernameChangeSchema } from "@/lib/validators";

const COOLDOWN_MS = 30 * 864e5;
/** تغییر آدرس فروشگاه: لینک قبلی از کار می‌افتد؛ حداکثر هر ۳۰ روز یک‌بار. */
export async function PATCH(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = usernameChangeSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if (p.data.username === c.store.username) return ok();
  if (c.store.usernameChangedAt && Date.now() - c.store.usernameChangedAt.getTime() < COOLDOWN_MS) return fail("آدرس فروشگاه را فقط هر ۳۰ روز یک‌بار می‌توان تغییر داد.", 429);
  try { await db.store.update({ where: { id: c.store.id }, data: { username: p.data.username, usernameChangedAt: new Date() } }); }
  catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return fail("این آدرس قبلاً گرفته شده است.", 409); throw e; }
  await audit("STORE_USERNAME_CHANGED", req, c.user.id, { from: c.store.username, to: p.data.username });
  return ok({ username: p.data.username });
}
