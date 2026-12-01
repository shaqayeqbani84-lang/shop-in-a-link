import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";

export const cartCookie = (slug: string) => `sil_cart_${slug}`;
const include = { items: { orderBy: { id: "asc" as const }, include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" as const } }, variants: true } }, variant: true } } };
export const cartToken = (slug: string) => cookies().get(cartCookie(slug))?.value;

export async function findCart(storeId: string, slug: string) {
  const token = cartToken(slug);
  if (!token) return null;
  return db.cart.findFirst({ where: { token, storeId }, include });
}
export type CartFull = NonNullable<Awaited<ReturnType<typeof findCart>>>;

/** فقط در Route Handler صدا زده شود (کوکی می‌نویسد). */
export async function ensureCart(storeId: string, slug: string) {
  const token = cartToken(slug);
  if (token) { const c = await db.cart.findFirst({ where: { token, storeId }, select: { id: true } }); if (c) return c; }
  const t = randomBytes(24).toString("hex");
  const c = await db.cart.create({ data: { token: t, storeId }, select: { id: true } });
  cookies().set(cartCookie(slug), t, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 864e2 });
  return c;
}
export async function cartCount(storeId: string, slug: string) {
  const token = cartToken(slug);
  if (!token) return 0;
  const r = await db.cartItem.aggregate({ where: { cart: { token, storeId } }, _sum: { quantity: true } });
  return r._sum.quantity ?? 0;
}
