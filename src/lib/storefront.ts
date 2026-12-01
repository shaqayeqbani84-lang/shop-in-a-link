import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "./db";
/** فروشگاه فعال با نام کاربری؛ در غیر این صورت 404 */
export const getStore = cache(async (slug: string) => {
  const s = await db.store.findFirst({ where: { username: slug.toLowerCase(), isActive: true } });
  if (!s) notFound();
  return s;
});
