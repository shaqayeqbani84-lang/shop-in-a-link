import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { audit, fail, ok } from "@/lib/http";
import { sniffImage } from "@/lib/image";
import { rateLimit } from "@/lib/rate-limit";
import { apiSellerStore } from "@/lib/seller";
import { getStorage } from "@/lib/storage";

const FIELD = { logo: "logoUrl", banner: "bannerUrl" } as const;
type Kind = keyof typeof FIELD;
const isKind = (k: unknown): k is Kind => k === "logo" || k === "banner";

/** آپلود لوگو/بنر فروشگاه (همان اعتبارسنجی تصاویر محصول: نوع واقعی فایل، حجم، نام تصادفی). */
export async function POST(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  if (!(await rateLimit(`upload:${c.user.id}`, 30, 10 * 60_000))) return fail("تعداد آپلودها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  let form: FormData;
  try { form = await req.formData(); } catch { return fail("فایل ارسال‌شده نامعتبر است."); }
  const kind = form.get("kind"), file = form.get("file");
  if (!isKind(kind)) return fail("نوع تصویر نامعتبر است.");
  if (!(file instanceof File)) return fail("فایلی ارسال نشده است.");
  const max = getEnv().MAX_UPLOAD_MB;
  if (file.size > max * 1024 * 1024) return fail(`حجم تصویر حداکثر ${max} مگابایت است.`, 413);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(buf);
  if (!type) return fail("فقط تصویر JPG، PNG یا WebP مجاز است.", 415);
  const storage = await getStorage();
  const url = await storage.put(`${c.store.id}/${randomUUID()}.${type.ext}`, buf, type.mime);
  const field = FIELD[kind];
  const old = c.store[field];
  await db.store.update({ where: { id: c.store.id }, data: { [field]: url } });
  if (old) await storage.remove(old); // آدرس‌های نمونه (/demo) نادیده گرفته می‌شوند
  await audit("STORE_IMAGE_UPLOADED", req, c.user.id, { kind });
  return ok({ url });
}
export async function DELETE(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const kind = new URL(req.url).searchParams.get("kind");
  if (!isKind(kind)) return fail("نوع تصویر نامعتبر است.");
  const field = FIELD[kind];
  const old = c.store[field];
  await db.store.update({ where: { id: c.store.id }, data: { [field]: null } });
  if (old) await (await getStorage()).remove(old);
  return ok();
}
