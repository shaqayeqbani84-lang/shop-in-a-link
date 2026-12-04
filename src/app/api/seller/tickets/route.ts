import { db } from "@/lib/db";
import { fail, ok, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { apiSeller } from "@/lib/seller";
import { firstError, ticketCreateSchema } from "@/lib/validators";
export async function POST(req: Request) {
  const c = await apiSeller(req);
  if ("error" in c) return c.error;
  const p = ticketCreateSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if (!(await rateLimit(`ticket:${c.user.id}`, 5, 60 * 60_000))) return fail("تعداد تیکت‌ها زیاد است. کمی بعد دوباره امتحان کنید.", 429);
  const t = await db.supportTicket.create({ data: { userId: c.user.id, subject: p.data.subject, body: p.data.body, category: p.data.category } });
  return ok({ id: t.id });
}
