import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok, readJson } from "@/lib/http";
import { firstError, toggleSchema } from "@/lib/validators";

/** فعال/غیرفعال‌سازی کاربر، فروشگاه یا محصول. مدیران قابل غیرفعال‌شدن از این مسیر نیستند. */
export async function POST(req: Request) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const p = toggleSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const { entity, id, isActive } = p.data;
  if (entity === "user") {
    const u = await db.user.findUnique({ where: { id } });
    if (!u) return fail("کاربر پیدا نشد.", 404);
    if (u.role === "ADMIN") return fail("وضعیت مدیر از این مسیر قابل تغییر نیست.", 409);
    await db.$transaction([db.user.update({ where: { id }, data: { isActive } }), ...(isActive ? [] : [db.session.deleteMany({ where: { userId: id } })])]);
  } else if (entity === "storeFeatured") {
    const r = await db.store.updateMany({ where: { id }, data: { featured: isActive } });
    if (!r.count) return fail("فروشگاه پیدا نشد.", 404);
  } else if (entity === "store") {
    const r = await db.store.updateMany({ where: { id }, data: { isActive } });
    if (!r.count) return fail("فروشگاه پیدا نشد.", 404);
  } else {
    const r = await db.product.updateMany({ where: { id }, data: { isActive } });
    if (!r.count) return fail("محصول پیدا نشد.", 404);
  }
  await audit("ADMIN_TOGGLE", req, a.user.id, { entity, id, isActive });
  return ok();
}
