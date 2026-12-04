import { db } from "./db";

/** پلن مؤثر فروشنده: آخرین اشتراک فعال و منقضی‌نشده؛ در غیر این صورت محدودیت‌های پلن رایگان. */
export async function getEntitlements(userId: string) {
  const sub = await db.subscription.findFirst({ where: { userId, status: "ACTIVE", endsAt: { gt: new Date() } }, orderBy: { endsAt: "desc" }, include: { plan: true } });
  const plan = sub?.plan ?? (await db.plan.findUnique({ where: { slug: "free" } }));
  return {
    plan, endsAt: sub?.endsAt ?? null, hasActiveSubscription: !!sub,
    maxProducts: plan?.maxProducts ?? 10, allowOnline: plan?.allowOnline ?? false, advancedReports: plan?.advancedReports ?? false,
  };
}
