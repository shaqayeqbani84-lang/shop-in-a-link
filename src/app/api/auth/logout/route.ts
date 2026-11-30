import { audit, fail, ok, sameOrigin } from "@/lib/http";
import { destroySession, getSessionUser } from "@/lib/session";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const user = await getSessionUser();
  await destroySession();
  await audit("LOGOUT", req, user?.id);
  return ok({ redirect: "/" });
}
