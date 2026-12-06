import { NextResponse } from "next/server";
import { db } from "./db";
export const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data }, { headers: { "Cache-Control": "no-store" } });
export const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });
/** روی Vercel هدرهای x-vercel-forwarded-for / x-forwarded-for توسط پلتفرم تنظیم می‌شوند؛ پشت پراکسی دیگر باید پراکسی هدر کاربر را بازنویسی کند. */
export const clientIp = (req: Request) => (req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
/** محافظت CSRF: اگر Origin ارسال شده باشد باید با Host یکی باشد (کوکی هم SameSite=Lax است). */
export function sameOrigin(req: Request) {
  const o = req.headers.get("origin");
  if (!o) return true;
  try { return new URL(o).host === req.headers.get("host"); } catch { return false; }
}
export async function readJson(req: Request): Promise<unknown> { try { return await req.json(); } catch { return null; } }
export const audit = (action: string, req: Request, userId?: string, meta?: object) =>
  db.auditLog.create({ data: { action, userId, ip: clientIp(req), meta: meta as object | undefined } }).catch(() => null);
