import { fail, sameOrigin } from "./http";
import { getSessionUser } from "./session";
/** فقط نقش ADMIN. نبود نشست → 401، نقش دیگر → 403. */
export async function apiAdmin(req: Request) {
  if (!sameOrigin(req)) return { error: fail("درخواست نامعتبر است.", 403) };
  const user = await getSessionUser();
  if (!user) return { error: fail("ابتدا وارد شوید.", 401) };
  if (user.role !== "ADMIN") return { error: fail("دسترسی مجاز نیست.", 403) };
  return { user };
}
