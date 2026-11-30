import { db } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { getStorage } from "@/lib/storage";

export async function DELETE(req: Request, { params }: { params: { id: string; imageId: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const img = await db.productImage.findFirst({ where: { id: params.imageId, productId: params.id, product: { storeId: c.store.id } } });
  if (!img) return fail("تصویر پیدا نشد.", 404);
  await db.productImage.delete({ where: { id: img.id } });
  await (await getStorage()).remove(img.url);
  return ok();
}
