import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { getEntitlements } from "@/lib/subscription";
import { clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { getGateway } from "@/lib/payment";
import { availableMethods } from "@/lib/payment/methods";
import { rateLimit } from "@/lib/rate-limit";
import { firstError, orderCodeSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const p = orderCodeSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if (!(await rateLimit(`paystart:ip:${clientIp(req)}`, 10, 15 * 60_000)) || !(await rateLimit(`paystart:code:${p.data.code}`, 5, 15 * 60_000))) return fail("تعداد تلاش‌ها زیاد است.", 429);
  const order = await db.order.findUnique({ where: { code: p.data.code }, include: { payments: true, address: true, store: true } });
  const pay = order?.payments[0];
  if (!order || !pay || pay.method !== "ONLINE") return fail("سفارش پیدا نشد.", 404);
  if (order.status !== "AWAITING_PAYMENT" || (pay.status !== "PENDING" && pay.status !== "FAILED")) return fail("این سفارش قابل پرداخت نیست.", 409);
  const env = getEnv();
  if (!availableMethods(order.store, env, (await getEntitlements(order.store.ownerId)).allowOnline).online) return fail("پرداخت آنلاین فعال نیست.", 400);
  try {
    // مبلغ همیشه از پرداخت ثبت‌شده در دیتابیس است
    const r = await getGateway().request({ amountToman: pay.amountToman, description: `سفارش ${order.code}`, callbackUrl: `${env.APP_URL}/api/pay/callback`, mobile: order.address.phone });
    await db.payment.update({ where: { id: pay.id }, data: { authority: r.authority, status: "PENDING", refId: null } });
    return ok({ url: r.payUrl });
  } catch { return fail("اتصال به درگاه ناموفق بود. دوباره تلاش کنید.", 502); }
}
