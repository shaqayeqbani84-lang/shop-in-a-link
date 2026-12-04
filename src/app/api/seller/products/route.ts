import { db } from "@/lib/db";
import { toFaDigits } from "@/lib/format";
import { getEntitlements } from "@/lib/subscription";
import { fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { LIMITS, firstError, productSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = productSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const d = p.data;
  const count = await db.product.count({ where: { storeId: c.store.id } });
  if (count >= LIMITS.products) return fail(`حداکثر ${LIMITS.products} محصول مجاز است.`, 409);
  const ent = await getEntitlements(c.user.id);
  if (count >= ent.maxProducts) return fail(`سقف پلن شما ${toFaDigits(ent.maxProducts)} محصول است. برای افزودن بیشتر، پلن را ارتقا دهید.`, 403);
  if (d.categoryId && !(await db.category.findFirst({ where: { id: d.categoryId, storeId: c.store.id }, select: { id: true } }))) return fail("دسته‌بندی نامعتبر است.", 400);
  const stock = d.variants.length ? d.variants.reduce((s, v) => s + v.stock, 0) : d.stock;
  const prod = await db.product.create({
    data: {
      storeId: c.store.id, categoryId: d.categoryId ?? null, name: d.name, description: d.description, priceToman: d.priceToman,
      salePriceToman: d.salePriceToman ?? null, stock, isActive: d.isActive,
      variants: { create: d.variants.map((v) => ({ color: v.color || null, size: v.size || null, extraPriceToman: v.extraPriceToman, stock: v.stock })) },
    },
  });
  return ok({ id: prod.id });
}
