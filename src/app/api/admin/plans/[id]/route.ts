import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok, readJson } from "@/lib/http";
import { firstError, planSchema } from "@/lib/validators";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const p = planSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const { slug: _ignored, ...d } = p.data; // شناسه پلن ثابت است
  void _ignored;
  const r = await db.plan.updateMany({ where: { id: params.id }, data: d });
  if (!r.count) return fail("پلن پیدا نشد.", 404);
  await audit("ADMIN_PLAN_UPDATED", req, a.user.id, { id: params.id });
  return ok();
}
