import { db } from "@/lib/db";
import { fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { categorySchema, firstError } from "@/lib/validators";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = categorySchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const r = await db.category.updateMany({ where: { id: params.id, storeId: c.store.id }, data: { name: p.data.name } });
  return r.count ? ok() : fail("دسته‌بندی پیدا نشد.", 404);
}
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const r = await db.category.deleteMany({ where: { id: params.id, storeId: c.store.id } }); // محصولات دسته، بدون دسته می‌شوند
  return r.count ? ok() : fail("دسته‌بندی پیدا نشد.", 404);
}
