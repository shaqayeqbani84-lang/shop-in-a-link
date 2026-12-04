import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { apiAdmin } from "@/lib/admin";
import { audit, fail, ok, readJson } from "@/lib/http";
import { firstError, planSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const a = await apiAdmin(req);
  if ("error" in a) return a.error;
  const p = planSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  if (!p.data.slug) return fail("شناسه پلن را وارد کنید.");
  const { slug, ...d } = p.data;
  try { await db.plan.create({ data: { slug, ...d } }); }
  catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return fail("این شناسه پلن قبلاً وجود دارد.", 409); throw e; }
  await audit("ADMIN_PLAN_CREATED", req, a.user.id, { slug });
  return ok();
}
