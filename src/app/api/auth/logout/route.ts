import { destroySession, getSession } from "@/lib/auth";
import { audit, fail, ok, sameOrigin } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const s = await getSession();
  destroySession();
  await audit("LOGOUT", req, s?.uid);
  return ok({ redirect: "/" });
}
