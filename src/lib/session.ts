import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { db } from "./db";
import { sessionCookieName } from "./cookie";
import { SESSION_TTL_MS, hashToken, newSessionToken } from "./otp";
import { clientIp } from "./http";

export async function createSession(userId: string, req: Request) {
  const token = newSessionToken();
  await db.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + SESSION_TTL_MS), ip: clientIp(req), userAgent: req.headers.get("user-agent")?.slice(0, 200) },
  });
  cookies().set(sessionCookieName(), token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_TTL_MS / 1000,
  });
}
export async function getSessionUser() {
  const token = cookies().get(sessionCookieName())?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!s || s.expiresAt < new Date() || !s.user.isActive) return null;
  return s.user;
}
export async function destroySession() {
  const token = cookies().get(sessionCookieName())?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  cookies().delete(sessionCookieName());
}
/** بررسی سمت سرور: نبود نشست → ورود؛ نقش نامناسب → 404 (وجود صفحه فاش نمی‌شود). */
export async function requireUser(roles?: Role[]) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) notFound();
  return user;
}
