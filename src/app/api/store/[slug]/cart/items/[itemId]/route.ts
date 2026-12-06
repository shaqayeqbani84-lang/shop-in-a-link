import { db } from "@/lib/db";
import { cartToken } from "@/lib/cart";
import { toFaDigits } from "@/lib/format";
import { clientIp, fail, ok, readJson, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { availableStock } from "@/lib/pricing";
import { cartQtySchema, firstError } from "@/lib/validators";

async function findItem(slug: string, itemId: string) {
  const token = cartToken(slug);
  if (!token) return null;
  // مالکیت: آیتم باید به سبدی با همین توکن و همین فروشگاه تعلق داشته باشد
  return db.cartItem.findFirst({ where: { id: itemId, cart: { token }, product: { store: { username: slug.toLowerCase() } } }, include: { product: true, variant: true } });
}
export async function PATCH(req: Request, { params }: { params: { slug: string; itemId: string } }) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  if (!(await rateLimit(`cartitem:${clientIp(req)}`, 120, 10 * 60_000))) return fail("تعداد درخواست‌ها زیاد است.", 429);
  const p = cartQtySchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const item = await findItem(params.slug, params.itemId);
  if (!item) return fail("آیتم پیدا نشد.", 404);
  const avail = availableStock(item.product, item.variant);
  if (p.data.quantity > avail) return fail(avail > 0 ? `فقط ${toFaDigits(avail)} عدد موجود است.` : "این محصول ناموجود است.", 409);
  await db.cartItem.update({ where: { id: item.id }, data: { quantity: p.data.quantity } });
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
