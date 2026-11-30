import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { getStorage } from "@/lib/storage";
import { firstError, productSchema } from "@/lib/validators";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = productSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const d = p.data;
  if (d.categoryId && !(await db.category.findFirst({ where: { id: d.categoryId, storeId: c.store.id }, select: { id: true } }))) return fail("دسته‌بندی نامعتبر است.", 400);
  const stock = d.variants.length ? d.variants.reduce((s, v) => s + v.stock, 0) : d.stock;
  try {
    const found = await db.$transaction(async (tx) => {
      const r = await tx.product.updateMany({
        where: { id: params.id, storeId: c.store.id },
        data: { categoryId: d.categoryId ?? null, name: d.name, description: d.description, priceToman: d.priceToman, salePriceToman: d.salePriceToman ?? null, stock, isActive: d.isActive },
      });
      if (!r.count) return false;
      await tx.productVariant.deleteMany({ where: { productId: params.id } });
      await tx.productVariant.createMany({ data: d.variants.map((v) => ({ productId: params.id, color: v.color || null, size: v.size || null, extraPriceToman: v.extraPriceToman, stock: v.stock })) });
      return true;
    });
    return found ? ok() : fail("محصول پیدا نشد.", 404);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") return fail("این محصول سفارش دارد و تنوع‌هایش قابل حذف نیست.", 409);
    console.error(e);
    return fail("خطای سرور. دوباره تلاش کنید.", 500);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const prod = await db.product.findFirst({ where: { id: params.id, storeId: c.store.id }, include: { images: true } });
  if (!prod) return fail("محصول پیدا نشد.", 404);
  try {
    await db.product.deleteMany({ where: { id: prod.id, storeId: c.store.id } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") return fail("این محصول سفارش دارد؛ به‌جای حذف، آن را غیرفعال کنید.", 409);
    throw e;
  }
  const storage = await getStorage();
  await Promise.all(prod.images.map((i) => storage.remove(i.url)));
  return ok();
}
