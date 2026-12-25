import { redirect } from "next/navigation";
import { db } from "./db";
import { fail, sameOrigin } from "./http";
import { getSessionUser, requireUser } from "./session";

/** برای API: احراز هویت + نقش فروشنده + مالکیت فروشگاه. هر query بعدی باید با store.id فیلتر شود. */
export async function apiSeller(req: Request) {
  if (!sameOrigin(req)) return { error: fail("درخواست نامعتبر است.", 403) };
  const user = await getSessionUser();
  if (!user) return { error: fail("ابتدا وارد شوید.", 401) };
  if (user.role !== "SELLER") return { error: fail("دسترسی مجاز نیست.", 403) };
  const store = await db.store.findUnique({ where: { ownerId: user.id } });
  return { user, store };
}
export async function apiSellerStore(req: Request) {
  const c = await apiSeller(req);
  // Return a fresh error object. Returning `c` keeps the un-narrowed union, so callers still see store as nullable after the error check.
  if ("error" in c) return { error: c.error };
  const store = c.store;
  if (!store) return { error: fail("ابتدا فروشگاه خود را بسازید.", 409) };
  if (!store.isActive) return { error: fail("فروشگاه شما غیرفعال شده است.", 403) };
  return { user: c.user, store };
}
/** برای صفحه‌های پنل فروشنده */
export async function requireSeller() {
  const user = await requireUser(["SELLER"]);
  const store = await db.store.findUnique({ where: { ownerId: user.id } });
  if (!store) redirect("/dashboard");
  return { user, store };
}
