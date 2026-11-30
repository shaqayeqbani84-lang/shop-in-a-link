import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { LIMITS, categorySchema, firstError } from "@/lib/validators";

export async function POST(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = categorySchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if ((await db.category.count({ where: { storeId: c.store.id } })) >= LIMITS.categories) return fail(`حداکثر ${LIMITS.categories} دسته‌بندی مجاز است.`, 409);
  const base = slugify(p.data.name);
  let slug = base;
  for (let i = 2; await db.category.findUnique({ where: { storeId_slug: { storeId: c.store.id, slug } } }); i++) slug = `${base}-${i}`;
  const cat = await db.category.create({ data: { storeId: c.store.id, name: p.data.name, slug } });
  return ok({ id: cat.id });
}
