import { z } from "zod";
import { db } from "@/lib/db";
import { audit, fail, ok, readJson } from "@/lib/http";
import { ORDER_STATUSES, canTransition } from "@/lib/order-status";
import { restoreStock } from "@/lib/orders";
import { apiSellerStore } from "@/lib/seller";

const schema = z.object({ status: z.enum(ORDER_STATUSES) });
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = schema.safeParse(await readJson(req));
  if (!p.success) return fail("وضعیت نامعتبر است.");
  const next = p.data.status;
  const order = await db.order.findFirst({ where: { id: params.id, storeId: c.store.id }, include: { items: true } });
  if (!order) return fail("سفارش پیدا نشد.", 404);
  if (!canTransition(order.status, next)) return fail("این تغییر وضعیت مجاز نیست.", 409);
  const done = await db.$transaction(async (tx) => {
    // شرط status قبلی در where: از دو بار انتقال هم‌زمان (و دو بار برگشت موجودی) جلوگیری می‌کند
    const r = await tx.order.updateMany({ where: { id: order.id, storeId: c.store.id, status: order.status }, data: { status: next } });
    if (r.count !== 1) return false;
    await tx.orderStatusLog.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: next, by: "SELLER" } });
    if (next === "CANCELLED") {
      await tx.payment.updateMany({ where: { orderId: order.id, status: "PENDING" }, data: { status: "FAILED" } });
      await restoreStock(tx, order.items);
    }
    return true;
  });
  if (!done) return fail("وضعیت سفارش هم‌زمان تغییر کرده است. صفحه را تازه کنید.", 409);
  await audit("ORDER_STATUS_CHANGED", req, c.user.id, { code: order.code, from: order.status, to: next });
  return ok();
}
