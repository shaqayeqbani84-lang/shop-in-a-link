import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { fail, ok, readJson, sameOrigin } from "@/lib/http";

const schema = z.object({ authority: z.string().regex(/^SBX[a-f0-9]{32}$/), result: z.enum(["ok", "cancel"]) });
/** فقط برای درگاه آزمایشی در توسعه؛ در production یا حالت live همیشه 404. */
export async function POST(req: Request) {
  const env = getEnv();
  if (env.PAYMENT_MODE === "live" || env.NODE_ENV === "production") return fail("پیدا نشد.", 404);
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const p = schema.safeParse(await readJson(req));
  if (!p.success) return fail("درخواست نامعتبر است.");
  const pay = await db.payment.findUnique({ where: { authority: p.data.authority } });
  if (!pay || pay.status !== "PENDING") return fail("تراکنش پیدا نشد.", 404);
  if (p.data.result === "ok") await db.payment.update({ where: { id: pay.id }, data: { refId: "SANDBOX-" + randomBytes(6).toString("hex") } });
  return ok({ url: `/api/pay/callback?Authority=${p.data.authority}&Status=${p.data.result === "ok" ? "OK" : "NOK"}` });
}
