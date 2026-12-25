import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { clientIp, fail, ok, sameOrigin } from "@/lib/http";
import { sniffImage } from "@/lib/image";
import { notifyStore } from "@/lib/notify";
import { rateLimit } from "@/lib/rate-limit";
import { firstError, trackSchema } from "@/lib/validators";

const WAITING = ["AWAITING_PAYMENT", "AWAITING_PAYMENT_REVIEW"] as const;
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!(await rateLimit(`receipt:ip:${clientIp(req)}`, 10, 15 * 60_000))) return fail("تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  let form: FormData;
  try { form = await req.formData(); } catch { return fail("فایل ارسال‌شده نامعتبر است."); }
  const p = trackSchema.safeParse({ code: form.get("code"), phone: form.get("phone") });
  if (!p.success) return fail(firstError(p.error));
  if (!(await rateLimit(`receipt:code:${p.data.code}`, 5, 15 * 60_000))) return fail("تعداد تلاش‌ها زیاد است.", 429);
  const file = form.get("file");
  if (!(file instanceof File)) return fail("تصویر رسید را انتخاب کنید.");
  const max = getEnv().MAX_UPLOAD_MB;
  if (file.size > max * 1024 * 1024) return fail(`حجم تصویر حداکثر ${max} مگابایت است.`, 413);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(buf);
  if (!type) return fail("فقط تصویر JPG، PNG یا WebP مجاز است.", 415);

  const order = await db.order.findUnique({ where: { code: p.data.code }, include: { payments: true, address: true } });
  if (!order || order.address.phone !== p.data.phone) return fail("سفارشی با این مشخصات پیدا نشد.", 404);
  const pay = order.payments[0];
  if (!pay || pay.method !== "CARD_TO_CARD") return fail("این سفارش کارت‌به‌کارت نیست.", 409);
  if (pay.status === "PAID" || !(WAITING as readonly string[]).includes(order.status)) return fail("برای این سفارش دیگر نمی‌توان رسید ارسال کرد.", 409);

  await db.$transaction([
    db.paymentReceipt.upsert({ where: { paymentId: pay.id }, update: { mime: type.mime, data: buf }, create: { paymentId: pay.id, mime: type.mime, data: buf } }),
    db.payment.update({ where: { id: pay.id }, data: { status: "PENDING", rejectReason: null } }),
    db.order.update({ where: { id: order.id }, data: { status: "AWAITING_PAYMENT_REVIEW" } }),
    ...(order.status !== "AWAITING_PAYMENT_REVIEW" ? [db.orderStatusLog.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: "AWAITING_PAYMENT_REVIEW", by: "CUSTOMER" } })] : []),
  ]);
  await notifyStore(order.storeId, { type: "RECEIPT_UPLOADED", title: `رسید پرداخت سفارش ${order.code} ارسال شد`, orderId: order.id });
  return ok();
}
