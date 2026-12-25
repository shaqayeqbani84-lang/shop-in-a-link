import { db } from "@/lib/db";
import { cartToken } from "@/lib/cart";
import { toFaDigits } from "@/lib/format";
import { clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { availableStock } from "@/lib/pricing";
import { rateLimit } from "@/lib/rate-limit";
import { cartItemUpdateSchema, firstError } from "@/lib/validators";

async function findItem(slug: string, itemId: string) {
  const token = cartToken(slug);
  if (!token) return null;
  // مالکیت: آیتم باید به سبدی با همین توکن و همین فروشگاه تعلق داشته باشد
  return db.cartItem.findFirst({ where: { id: itemId, cart: { token }, product: { store: { username: slug.toLowerCase() } } }, include: { product: { include: { variants: true } }, variant: true } });
}
const stockMsg = (avail: number) => (avail > 0 ? `فقط ${toFaDigits(avail)} عدد موجود است.` : "این محصول ناموجود است.");

export async function PATCH(req: Request, { params }: { params: { slug: string; itemId: string } }) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!(await rateLimit(`cartitem:${clientIp(req)}`, 120, 10 * 60_000))) return fail("تعداد درخواست‌ها زیاد است.", 429);
  const p = cartItemUpdateSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const item = await findItem(params.slug, params.itemId);
  if (!item) return fail("آیتم پیدا نشد.", 404);

  if (p.data.variantId && p.data.variantId !== item.variantId) {
    const nv = item.product.variants.find((v) => v.id === p.data.variantId);
    if (!nv) return fail("گزینه انتخابی نامعتبر است.");
    const dup = await db.cartItem.findFirst({ where: { cartId: item.cartId, productId: item.productId, variantId: nv.id, id: { not: item.id } } });
    const qty = (p.data.quantity ?? item.quantity) + (dup?.quantity ?? 0);
    const avail = availableStock(item.product, nv);
    if (qty > avail || qty > 20) return fail(stockMsg(avail), 409);
    if (dup) { await db.$transaction([db.cartItem.update({ where: { id: dup.id }, data: { quantity: qty } }), db.cartItem.delete({ where: { id: item.id } })]); return ok(); }
    await db.cartItem.update({ where: { id: item.id }, data: { variantId: nv.id, quantity: qty } });
    return ok();
  }
  const q = p.data.quantity ?? item.quantity;
  const avail = availableStock(item.product, item.variant);
  if (q > avail) return fail(stockMsg(avail), 409);
  await db.cartItem.update({ where: { id: item.id }, data: { quantity: q } });
  return ok();
}
export async function DELETE(req: Request, { params }: { params: { slug: string; itemId: string } }) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!(await rateLimit(`cartitem:${clientIp(req)}`, 120, 10 * 60_000))) return fail("تعداد درخواست‌ها زیاد است.", 429);
  const item = await findItem(params.slug, params.itemId);
  if (!item) return fail("آیتم پیدا نشد.", 404);
  await db.cartItem.delete({ where: { id: item.id } });
  return ok();
}
