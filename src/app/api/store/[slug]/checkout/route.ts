import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { cartToken } from "@/lib/cart";
import { getEnv } from "@/lib/env";
import { getShippingMethods } from "@/lib/shipping";
import { getEntitlements } from "@/lib/subscription";
import { notifyStore } from "@/lib/notify";
import { availableMethods } from "@/lib/payment/methods";
import { audit, clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { generateOrderCode } from "@/lib/order-code";
import { unitPrice, variantLabel } from "@/lib/pricing";
import { rateLimit } from "@/lib/rate-limit";
import { checkoutSchema, firstError } from "@/lib/validators";

class OrderError extends Error {}

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!(await rateLimit(`checkout:${clientIp(req)}`, 10, 15 * 60_000))) return fail("تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  const p = checkoutSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const d = p.data;
  const store = await db.store.findFirst({ where: { username: params.slug.toLowerCase(), isActive: true } });
  if (!store) return fail("فروشگاه پیدا نشد.", 404);
  const env = getEnv();
  const ent = await getEntitlements(store.ownerId);
  const methods = availableMethods(store, env, ent.allowOnline);
  if (!(d.paymentMethod === "CARD_TO_CARD" ? methods.card : methods.online)) return fail("این روش پرداخت در این فروشگاه فعال نیست.", 400);
  const shippingOptions = getShippingMethods(store);
  const chosenShipping = shippingOptions.find((m) => m.id === d.shippingId) ?? (shippingOptions.length === 1 ? shippingOptions[0] : null);
  if (!chosenShipping) return fail("روش ارسال را انتخاب کنید.", 400);

  // جلوگیری از سفارش تکراری (دابل‌کلیک / تلاش مجدد)
  const dup = await db.order.findUnique({ where: { idempotencyKey: d.idempotencyKey } });
  if (dup) return dup.storeId === store.id ? ok({ code: dup.code }) : fail("درخواست نامعتبر است.", 400);

  const token = cartToken(store.username);
  const cart = token ? await db.cart.findFirst({ where: { token, storeId: store.id }, include: { items: true } }) : null;
  if (!cart || cart.items.length === 0) return fail("سبد خرید خالی است.", 400);

  try {
    const code = await db.$transaction(async (tx) => {
      let subtotal = 0;
      const lines: { productId: string; variantId: string | null; nameSnapshot: string; unitPriceToman: number; quantity: number }[] = [];
      for (const it of cart.items) {
        // قیمت، فعال‌بودن و موجودی همیشه از دیتابیس خوانده می‌شود، نه از مرورگر
        const product = await tx.product.findFirst({ where: { id: it.productId, storeId: store.id, isActive: true }, include: { variants: true } });
        if (!product) throw new OrderError("یکی از محصولات سبد دیگر موجود نیست. سبد را بررسی کنید.");
        const variant = it.variantId ? product.variants.find((v) => v.id === it.variantId) ?? null : null;
        if (it.variantId && !variant) throw new OrderError(`گزینه انتخابی «${product.name}» دیگر موجود نیست.`);
        if (variant) {
          const r = await tx.productVariant.updateMany({ where: { id: variant.id, stock: { gte: it.quantity } }, data: { stock: { decrement: it.quantity } } });
          if (r.count === 0) throw new OrderError(`موجودی «${product.name}» کافی نیست.`);
        }
        const r2 = await tx.product.updateMany({ where: { id: product.id, stock: { gte: it.quantity } }, data: { stock: { decrement: it.quantity } } });
        if (r2.count === 0) throw new OrderError(`موجودی «${product.name}» کافی نیست.`);
        const unit = unitPrice(product, variant);
        subtotal += unit * it.quantity;
        lines.push({ productId: product.id, variantId: variant?.id ?? null, nameSnapshot: variant ? `${product.name} (${variantLabel(variant)})` : product.name, unitPriceToman: unit, quantity: it.quantity });
      }
      const shipping = chosenShipping.feeToman; // هزینه فقط از تنظیمات فروشگاه
      const total = subtotal + shipping;
      const address = await tx.address.create({ data: { fullName: d.fullName, phone: d.phone, province: d.province, city: d.city, postalCode: d.postalCode, line: d.line } });
      const orderCode = generateOrderCode();
      const order = await tx.order.create({
        data: { code: orderCode, storeId: store.id, addressId: address.id, status: "AWAITING_PAYMENT", shippingToman: shipping, shippingMethod: chosenShipping.name, totalToman: total, note: d.note || null, idempotencyKey: d.idempotencyKey, items: { create: lines } },
      });
      await tx.payment.create({ data: { orderId: order.id, method: d.paymentMethod, amountToman: total, isSandbox: d.paymentMethod === "ONLINE" && env.PAYMENT_MODE !== "live" } });
      await tx.orderStatusLog.create({ data: { orderId: order.id, toStatus: "AWAITING_PAYMENT", by: "CUSTOMER" } });
      await tx.cart.delete({ where: { id: cart.id } });
      return orderCode;
    });
    await audit("ORDER_CREATED", req, undefined, { code });
    await notifyStore(store.id, { type: "ORDER_CREATED", title: `سفارش جدید ${code}`, orderId: undefined });
    return ok({ code });
  } catch (e) {
    if (e instanceof OrderError) return fail(e.message, 409);
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const again = await db.order.findUnique({ where: { idempotencyKey: d.idempotencyKey } });
      if (again) return ok({ code: again.code });
    }
    console.error(e);
    return fail("ثبت سفارش ناموفق بود. دوباره تلاش کنید.", 500);
  }
}
