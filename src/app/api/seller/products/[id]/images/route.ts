import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { audit, fail, ok } from "@/lib/http";
import { sniffImage } from "@/lib/image";
import { rateLimit } from "@/lib/rate-limit";
import { apiSellerStore } from "@/lib/seller";
import { getStorage } from "@/lib/storage";
import { LIMITS } from "@/lib/validators";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  if (!(await rateLimit(`upload:${c.user.id}`, 30, 10 * 60_000))) return fail("تعداد آپلودها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  const prod = await db.product.findFirst({ where: { id: params.id, storeId: c.store.id }, include: { images: { select: { id: true } } } });
  if (!prod) return fail("محصول پیدا نشد.", 404);
  if (prod.images.length >= LIMITS.imagesPerProduct) return fail(`حداکثر ${LIMITS.imagesPerProduct} تصویر برای هر محصول مجاز است.`, 409);

  const maxBytes = getEnv().MAX_UPLOAD_MB * 1024 * 1024;
  let file: FormDataEntryValue | null = null;
  try { file = (await req.formData()).get("file"); } catch { return fail("فایل ارسال‌شده نامعتبر است.", 400); }
  if (!(file instanceof File)) return fail("فایلی ارسال نشده است.", 400);
  if (file.size > maxBytes) return fail(`حجم تصویر حداکثر ${getEnv().MAX_UPLOAD_MB} مگابایت است.`, 413);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(buf);
  if (!type) return fail("فقط تصویر JPG، PNG یا WebP مجاز است.", 415);

  const key = `${c.store.id}/${randomUUID()}.${type.ext}`;
  const url = await (await getStorage()).put(key, buf, type.mime);
  const img = await db.productImage.create({ data: { productId: prod.id, url, sortOrder: prod.images.length } });
  await audit("PRODUCT_IMAGE_UPLOADED", req, c.user.id);
  return ok({ id: img.id, url });
}
