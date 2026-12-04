import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok, readJson } from "@/lib/http";
import { assignSchema, firstError } from "@/lib/validators";

/** ثبت یا تمدید اشتراک توسط مدیر (پرداخت خودکار اشتراک هنوز وجود ندارد). */
export async function POST(req: Request) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const p = assignSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const [user, plan] = await Promise.all([db.user.findUnique({ where: { phone: p.data.phone } }), db.plan.findUnique({ where: { slug: p.data.planSlug } })]);
  if (!user || user.role !== "SELLER") return fail("فروشنده‌ای با این شماره پیدا نشد.", 404);
  if (!plan) return fail("پلن پیدا نشد.", 404);
  const days = p.data.days ?? plan.durationDays;
  const now = new Date();
  await db.$transaction(async (tx) => {
    const active = await tx.subscription.findFirst({ where: { userId: user.id, status: "ACTIVE", endsAt: { gt: now } }, orderBy: { endsAt: "desc" } });
    if (p.data.extend && active && active.planId === plan.id) {
      await tx.subscription.update({ where: { id: active.id }, data: { endsAt: new Date(active.endsAt.getTime() + days * 864e5) } });
      return;
    }
    await tx.subscription.updateMany({ where: { userId: user.id, status: "ACTIVE" }, data: { status: "CANCELLED" } });
    await tx.subscription.create({ data: { userId: user.id, planId: plan.id, endsAt: new Date(now.getTime() + days * 864e5) } });
  });
  await audit("ADMIN_SUBSCRIPTION_SET", req, a.user.id, { userId: user.id, plan: plan.slug, days, extend: !!p.data.extend });
  return ok();
}
