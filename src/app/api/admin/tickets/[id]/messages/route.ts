import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok, readJson } from "@/lib/http";
import { notifyStore } from "@/lib/notify";
import { firstError, ticketMessageSchema } from "@/lib/validators";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const p = ticketMessageSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const t = await db.supportTicket.findUnique({ where: { id: params.id }, include: { user: { select: { store: { select: { id: true } } } } } });
  if (!t) return fail("تیکت پیدا نشد.", 404);
  await db.$transaction([
    db.ticketMessage.create({ data: { ticketId: t.id, authorId: a.user.id, isStaff: true, body: p.data.body } }),
    db.supportTicket.update({ where: { id: t.id }, data: { status: t.status === "OPEN" ? "IN_PROGRESS" : t.status } }),
  ]);
  await audit("ADMIN_TICKET_REPLY", req, a.user.id, { id: t.id });
  if (t.user.store) await notifyStore(t.user.store.id, { type: "TICKET_REPLY", title: `پاسخ جدید به تیکت «${t.subject}»` });
  return ok();
}
