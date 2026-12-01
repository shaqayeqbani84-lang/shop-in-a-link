import { db } from "@/lib/db";
import { fail, ok, readJson } from "@/lib/http";
import { apiSellerStore } from "@/lib/seller";
import { firstError, paymentSettingsSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = paymentSettingsSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const d = p.data;
  await db.store.update({ where: { id: c.store.id }, data: { acceptCard: d.acceptCard, acceptOnline: d.acceptOnline, cardNumber: d.cardNumber || null, cardHolder: d.cardHolder || null } });
  return ok();
}
