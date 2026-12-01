import { db } from "@/lib/db";
import { ok } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";

export async function GET(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  return ok({ unread: await db.notification.count({ where: { storeId: c.store.id, readAt: null } }) });
}
export async function POST(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  await db.notification.updateMany({ where: { storeId: c.store.id, readAt: null }, data: { readAt: new Date() } });
  return ok();
}
