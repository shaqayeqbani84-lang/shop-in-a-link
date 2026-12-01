import { db } from "@/lib/db";
import { ensureCart } from "@/lib/cart";
import { toFaDigits } from "@/lib/format";
import { clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { availableStock } from "@/lib/pricing";
import { rateLimit } from "@/lib/rate-limit";
import { cartItemSchema, firstError } from "@/lib/validators";

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!(await rateLimit(`cart:${clientIp(req)}`, 60, 10 * 60_000))) return fail("تعداد درخواست‌ها زیاد است.", 429);
  const store = await db.store.findFirst({ where: { username: params.slug.toLowerCase(), isActive: true } });
  if (!store) return fail("فروشگاه پیدا نشد.", 404);
  const p = cartItemSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const { productId, variantId, quantity } = p.data;
  const product = await db.product.findFirst({ where: { id: productId, storeId: store.id, isActive: true }, include: { variants: true } });
  if (!product) return fail("محصول پیدا نشد.", 404);
  let variant = null as (typeof product.variants)[number] | null;
  if (product.variants.length) {
    if (!variantId) return fail("رنگ یا سایز را انتخاب کنید.");
    variant = product.variants.find((v) => v.id === variantId) ?? null;
    if (!variant) return fail("گزینه انتخابی نامعتبر است.");
  } else if (variantId) return fail("گزینه انتخابی نامعتبر است.");

  const cart = await ensureCart(store.id, store.username);
  const existing = await db.cartItem.findFirst({ where: { cartId: cart.id, productId: product.id, variantId: variant?.id ?? null } });
  const total = (existing?.quantity ?? 0) + quantity;
  const avail = availableStock(product, variant);
  if (total > avail) return fail(avail > 0 ? `فقط ${toFaDigits(avail)} عدد موجود است.` : "این محصول ناموجود است.", 409);
  if (existing) await db.cartItem.update({ where: { id: existing.id }, data: { quantity: total } });
  else {
    if ((await db.cartItem.count({ where: { cartId: cart.id } })) >= 30) return fail("سبد خرید حداکثر ۳۰ آیتم دارد.", 409);
    await db.cartItem.create({ data: { cartId: cart.id, productId: product.id, variantId: variant?.id ?? null, quantity } });
  }
  return ok();
}
