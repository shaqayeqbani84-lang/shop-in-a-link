import { db } from "@/lib/db";
import { clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { firstError, trackSchema } from "@/lib/validators";

const NOT_FOUND = "سفارشی با این مشخصات پیدا نشد.";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const p = trackSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if (!(await rateLimit(`track:ip:${clientIp(req)}`, 20, 15 * 60_000)) || !(await rateLimit(`track:code:${p.data.code}`, 10, 15 * 60_000)))
    return fail("تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  const order = await db.order.findUnique({ where: { code: p.data.code }, include: { address: true, items: true, store: { select: { title: true } }, payments: { select: { method: true } } } });
  // کد و شماره موبایل سفارش باید هر دو درست باشند؛ پیام خطا یکسان است
  if (!order || order.address.phone !== p.data.phone) return fail(NOT_FOUND, 404);
  return ok({
    order: { code: order.code, status: order.status, createdAt: order.createdAt, storeTitle: order.store.title, shippingToman: order.shippingToman, totalToman: order.totalToman, paymentMethod: order.payments[0]?.method ?? null,
      items: order.items.map((i) => ({ name: i.nameSnapshot, quantity: i.quantity, unitPriceToman: i.unitPriceToman })) },
  });
}
