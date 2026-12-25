import { db } from "@/lib/db";
import { audit, fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { firstError, paymentActionSchema } from "@/lib/validators";

const WAITING = ["AWAITING_PAYMENT", "AWAITING_PAYMENT_REVIEW"] as ("AWAITING_PAYMENT" | "AWAITING_PAYMENT_REVIEW")[];
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = paymentActionSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const pay = await db.payment.findFirst({ where: { id: params.id, order: { storeId: c.store.id } }, include: { order: true } }); // مالکیت
  if (!pay) return fail("پرداخت پیدا نشد.", 404);
  if (pay.method !== "CARD_TO_CARD") return fail("پرداخت آنلاین فقط توسط درگاه تأیید می‌شود.", 409);
  if (pay.status !== "PENDING" || !WAITING.includes(pay.order.status as never)) return fail("وضعیت این پرداخت قابل تغییر نیست.", 409);

  const approve = p.data.action === "approve";
  const done = await db.$transaction(async (tx) => {
    const r = await tx.payment.updateMany({ where: { id: pay.id, status: "PENDING" }, data: approve ? { status: "PAID" } : { status: "REJECTED", rejectReason: p.data.reason || null } });
    if (r.count !== 1) return false;
    const o = await tx.order.updateMany({ where: { id: pay.orderId, status: { in: WAITING } }, data: { status: approve ? "REVIEWING" : "AWAITING_PAYMENT" } });
    if (o.count !== 1) throw new Error("order_state_changed"); // برگشت کامل تراکنش
    await tx.orderStatusLog.create({ data: { orderId: pay.orderId, fromStatus: pay.order.status, toStatus: approve ? "REVIEWING" : "AWAITING_PAYMENT", by: "SELLER" } });
    return true;
  }).catch(() => false);
  if (!done) return fail("وضعیت هم‌زمان تغییر کرده است. صفحه را تازه کنید.", 409);
  await audit(approve ? "PAYMENT_APPROVED" : "PAYMENT_REJECTED", req, c.user.id, { code: pay.order.code });
  return ok();
}
