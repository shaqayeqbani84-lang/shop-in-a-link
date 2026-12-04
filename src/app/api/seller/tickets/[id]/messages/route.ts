import { db } from "@/lib/db";
import { fail, ok, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { apiSeller } from "@/lib/seller";
import { firstError, ticketMessageSchema } from "@/lib/validators";
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSeller(req);
  if ("error" in c) return c.error;
  const p = ticketMessageSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if (!(await rateLimit(`tmsg:${c.user.id}`, 20, 60 * 60_000))) return fail("تعداد پیام‌ها زیاد است.", 429);
  const t = await db.supportTicket.findFirst({ where: { id: params.id, userId: c.user.id } }); // مالکیت
  if (!t) return fail("تیکت پیدا نشد.", 404);
  await db.$transaction([
    db.ticketMessage.create({ data: { ticketId: t.id, authorId: c.user.id, isStaff: false, body: p.data.body } }),
    db.supportTicket.update({ where: { id: t.id }, data: { status: "OPEN" } }), // پیام جدید، تیکت بسته را دوباره باز می‌کند
  ]);
  return ok();
}
