import { db } from "./db";
import { getSmsProvider } from "./sms";

/** اعلان درون‌برنامه‌ای برای فروشنده + پیامک (آداپتور؛ فعلاً Mock). خطا هرگز جریان اصلی را خراب نمی‌کند. */
export async function notifyStore(storeId: string, n: { type: string; title: string; body?: string; orderId?: string }) {
  try {
    const store = await db.store.findUnique({ where: { id: storeId }, select: { owner: { select: { phone: true } } } });
    if (!store) return;
    await db.notification.create({ data: { storeId, type: n.type, title: n.title, body: n.body, orderId: n.orderId } });
    await getSmsProvider().send(store.owner.phone, `${n.title} — Shop-in-a-Link`);
  } catch { console.error("notifyStore failed"); }
}
