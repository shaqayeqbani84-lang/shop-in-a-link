import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";

const h = (s: string) => createHash("sha256").update(s).digest();
/** مخصوص Vercel Cron (Authorization: Bearer CRON_SECRET). بدون CRON_SECRET غیرفعال است. */
export async function GET(req: Request) {
  const secret = getEnv().CRON_SECRET;
  if (!secret) return new NextResponse(null, { status: 404 });
  if (!timingSafeEqual(h(req.headers.get("authorization") ?? ""), h(`Bearer ${secret}`))) return new NextResponse(null, { status: 401 });
  const now = new Date();
  const [subs, sessions, otps, limits] = await Promise.all([
    db.subscription.updateMany({ where: { status: "ACTIVE", endsAt: { lt: now } }, data: { status: "EXPIRED" } }),
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.otpChallenge.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - 864e5) } } }),
    db.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }),
  ]);
  return NextResponse.json({ ok: true, expiredSubscriptions: subs.count, sessions: sessions.count, otp: otps.count, rateLimits: limits.count });
}
