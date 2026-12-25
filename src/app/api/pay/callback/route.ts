import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { audit } from "@/lib/http";
import { notifyStore } from "@/lib/notify";
import { getGateway } from "@/lib/payment";

/** بازگشت از درگاه (GET). اعتبار پرداخت فقط با verify سمت سرور به درگاه تعیین می‌شود، نه با پارامترهای URL. */
export async function GET(req: Request) {
  const base = getEnv().APP_URL;
  const u = new URL(req.url);
  const authority = u.searchParams.get("Authority");
  const status = u.searchParams.get("Status");
  const home = NextResponse.redirect(new URL("/", base));
  if (!authority) return home;
  const pay = await db.payment.findUnique({ where: { authority }, include: { order: { include: { store: { select: { username: true } } } } } });
  if (!pay) return home;
  const go = (r: string) => NextResponse.redirect(new URL(`/store/${pay.order.store.username}/done/${pay.order.code}?pay=${r}`, base));

  if (pay.status === "PAID") return go("ok"); // کال‌بک تکراری
  if (status !== "OK") {
    await db.payment.updateMany({ where: { id: pay.id, status: "PENDING" }, data: { status: "FAILED" } });
    return go("cancel");
  }
  let v;
  try { v = await getGateway().verify({ authority, amountToman: pay.amountToman }); } catch { return go("error"); } // وضعیت PENDING می‌ماند؛ بازگشت مجدد ممکن است
  if (!v.ok) {
    await db.payment.updateMany({ where: { id: pay.id, status: "PENDING" }, data: { status: "FAILED" } });
    return go("failed");
  }
  const paid = await db.$transaction(async (tx) => {
    // فقط یک‌بار (کال‌بک هم‌زمان count=0 می‌گیرد)
    const r = await tx.payment.updateMany({ where: { id: pay.id, status: "PENDING" }, data: { status: "PAID", refId: v.refId ?? null } });
    if (r.count !== 1) return false;
    const moved = await tx.order.updateMany({ where: { id: pay.orderId, status: "AWAITING_PAYMENT" }, data: { status: "REVIEWING" } });
    if (moved.count === 1) await tx.orderStatusLog.create({ data: { orderId: pay.orderId, fromStatus: "AWAITING_PAYMENT", toStatus: "REVIEWING", by: "GATEWAY" } });
    return true;
  });
  if (paid) {
    await audit("PAYMENT_PAID", req, undefined, { code: pay.order.code, sandbox: pay.isSandbox });
    await notifyStore(pay.order.storeId, { type: "PAYMENT_PAID", title: `پرداخت سفارش ${pay.order.code} انجام شد`, orderId: pay.orderId });
  }
  return go("ok");
}

export const dynamic = "force-dynamic";
