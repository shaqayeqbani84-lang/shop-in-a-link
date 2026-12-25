import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { notifyStore } from "@/lib/notify";
import { restoreStock } from "@/lib/orders";

const h = (s: string) => createHash("sha256").update(s).digest();
/** نگهداری روزانه (Vercel Cron با Authorization: Bearer CRON_SECRET). بدون CRON_SECRET غیرفعال است. */
export async function GET(req: Request) {
  const env = getEnv();
  if (!env.CRON_SECRET) return new NextResponse(null, { status: 404 });
  if (!timingSafeEqual(h(req.headers.get("authorization") ?? ""), h(`Bearer ${env.CRON_SECRET}`))) return new NextResponse(null, { status: 401 });
  const now = new Date();
  const [subs, sessions, otps, limits, carts] = await Promise.all([
    db.subscription.updateMany({ where: { status: "ACTIVE", endsAt: { lt: now } }, data: { status: "EXPIRED" } }),
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.otpChallenge.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - 864e5) } } }),
    db.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }),
    db.cart.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - 30 * 864e5) } } }),
  ]);

  // سفارش‌های پرداخت‌نشده (بدون رسید در انتظار تأیید و بدون پرداخت موفق): لغو و برگرداندن موجودی
  const cutoff = new Date(now.getTime() - env.ORDER_EXPIRY_HOURS * 3600_000);
  const stale = await db.order.findMany({ where: { status: "AWAITING_PAYMENT", createdAt: { lt: cutoff }, payments: { none: { status: "PAID" } } }, include: { items: true }, take: 200 });
  let expired = 0;
  for (const o of stale) {
    const done = await db.$transaction(async (tx) => {
      const r = await tx.order.updateMany({ where: { id: o.id, status: "AWAITING_PAYMENT" }, data: { status: "CANCELLED" } });
      if (r.count !== 1) return false; // هم‌زمان تغییر کرده
      await tx.payment.updateMany({ where: { orderId: o.id, status: { in: ["PENDING", "FAILED"] } }, data: { status: "FAILED" } });
      await restoreStock(tx, o.items);
      await tx.orderStatusLog.create({ data: { orderId: o.id, fromStatus: "AWAITING_PAYMENT", toStatus: "CANCELLED", by: "SYSTEM" } });
      return true;
    });
    if (done) { expired++; await notifyStore(o.storeId, { type: "ORDER_EXPIRED", title: `سفارش ${o.code} به‌دلیل پرداخت‌نشدن لغو شد`, orderId: o.id }); }
  }
  return NextResponse.json({ ok: true, expiredSubscriptions: subs.count, sessions: sessions.count, otp: otps.count, rateLimits: limits.count, carts: carts.count, expiredOrders: expired });
}

export const dynamic = "force-dynamic";
