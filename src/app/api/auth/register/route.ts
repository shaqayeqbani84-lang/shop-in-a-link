import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { firstError, registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!allow(`reg:${clientIp(req)}`, 10, 15 * 60_000)) return fail("تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  const parsed = registerSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(firstError(parsed.error));
  const d = parsed.data;
  const free = await db.plan.findUnique({ where: { slug: "free" } });
  if (!free) return fail("پلن رایگان تعریف نشده است. دستور seed را اجرا کنید.", 500);
  try {
    const passwordHash = await bcrypt.hash(d.password, 12);
    const user = await db.$transaction(async (tx) => {
      const u = await tx.user.create({ data: { name: d.name, phone: d.phone, passwordHash, role: "SELLER" } });
      await tx.store.create({ data: { ownerId: u.id, username: d.username, title: d.storeTitle } });
      await tx.subscription.create({ data: { userId: u.id, planId: free.id, endsAt: new Date(Date.now() + 365 * 864e5) } });
      return u;
    });
    await createSession({ uid: user.id, role: user.role });
    await audit("REGISTER", req, user.id);
    return ok({ redirect: "/dashboard" });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const t = String(e.meta?.target ?? "");
      return fail(t.includes("username") ? "این نام کاربری فروشگاه قبلاً گرفته شده است." : "این شماره موبایل قبلاً ثبت‌نام کرده است.", 409);
    }
    console.error(e);
    return fail("خطای سرور. دوباره تلاش کنید.", 500);
  }
}
