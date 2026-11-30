import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { COOKIE, readToken, signToken, type Session } from "./token";

export async function createSession(s: Session) {
  cookies().set(COOKIE, await signToken(s), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
}
export const destroySession = () => cookies().delete(COOKIE);
export const getSession = () => readToken(cookies().get(COOKIE)?.value);

/** کاربر را از دیتابیس می‌خواند و فعال‌بودن و نقش را در سمت سرور بررسی می‌کند. */
export async function requireUser(role?: Session["role"]) {
  const s = await getSession();
  if (!s) redirect("/login");
  const user = await db.user.findUnique({ where: { id: s.uid }, include: { store: true } });
  if (!user || !user.isActive) redirect("/login");
  if (role && user.role !== role) redirect("/dashboard");
  return user;
}
