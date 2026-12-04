import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok } from "@/lib/http";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const r = await db.subscription.updateMany({ where: { id: params.id, status: "ACTIVE" }, data: { status: "CANCELLED" } });
  if (!r.count) return fail("اشتراک فعالی پیدا نشد.", 404);
  await audit("ADMIN_SUBSCRIPTION_CANCELLED", req, a.user.id, { id: params.id });
  return ok();
}
