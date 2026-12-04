import { z } from "zod";
import { db } from "@/lib/db";
import { fail, ok, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { apiSeller } from "@/lib/seller";

/** درخواست تغییر پلن: تیکت دسته PLAN برای مدیر (پرداخت خودکار اشتراک هنوز وجود ندارد). */
export async function POST(req: Request) {
  const c = await apiSeller(req);
  if ("error" in c) return c.error;
  const p = z.object({ planSlug: z.string().min(1) }).safeParse(await readJson(req));
  if (!p.success) return fail("درخواست نامعتبر است.");
  const plan = await db.plan.findFirst({ where: { slug: p.data.planSlug, isActive: true } });
  if (!plan) return fail("پلن پیدا نشد.", 404);
  if (!(await rateLimit(`planreq:${c.user.id}`, 3, 60 * 60_000))) return fail("تعداد درخواست‌ها زیاد است.", 429);
  if (await db.supportTicket.findFirst({ where: { userId: c.user.id, category: "PLAN", status: { not: "CLOSED" } } })) return fail("درخواست تغییر پلن باز دارید. منتظر پاسخ پشتیبانی بمانید.", 409);
  await db.supportTicket.create({ data: { userId: c.user.id, category: "PLAN", subject: `درخواست تغییر پلن به «${plan.name}»`, body: `فروشنده درخواست تغییر پلن به «${plan.name}» (${plan.slug}) را دارد.` } });
  return ok();
}
