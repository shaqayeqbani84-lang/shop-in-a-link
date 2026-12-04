import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok, readJson } from "@/lib/http";
import { firstError, ticketStatusSchema } from "@/lib/validators";
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const p = ticketStatusSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const r = await db.supportTicket.updateMany({ where: { id: params.id }, data: { status: p.data.status } });
  if (!r.count) return fail("تیکت پیدا نشد.", 404);
  await audit("ADMIN_TICKET_STATUS", req, a.user.id, { id: params.id, status: p.data.status });
  return ok();
}
