import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
export const dynamic = "force-dynamic"; // هنگام build به دیتابیس نیازی نیست

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getEnv().APP_URL;
  const [stores, products] = await Promise.all([
    db.store.findMany({ where: { isActive: true }, select: { username: true, createdAt: true }, take: 5000 }),
    db.product.findMany({ where: { isActive: true, store: { isActive: true } }, select: { id: true, createdAt: true, store: { select: { username: true } } }, take: 10000 }),
  ]);
  return [
    ...["", "/features", "/pricing", "/help", "/support", "/terms", "/privacy"].map((p) => ({ url: `${base}${p}` })),
    ...stores.map((s) => ({ url: `${base}/store/${s.username}`, lastModified: s.createdAt })),
    ...products.map((p) => ({ url: `${base}/store/${p.store.username}/p/${p.id}`, lastModified: p.createdAt })),
  ];
}
