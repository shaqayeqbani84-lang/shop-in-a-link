import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { audit, fail, ok, readJson } from "@/lib/http";
import { apiSeller, apiSellerStore } from "@/lib/seller";
import { firstError, storeCreateSchema, storeUpdateSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const c = await apiSeller(req);
  if ("error" in c) return c.error;
  if (c.store) return fail("شما قبلاً فروشگاه ساخته‌اید.", 409);
  const p = storeCreateSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const d = p.data;
  const free = await db.plan.findUnique({ where: { slug: "free" } });
  if (!free) return fail("پلن رایگان تعریف نشده است. دستور seed را اجرا کنید.", 500);
  try {
    await db.$transaction(async (tx) => {
      await tx.store.create({ data: { ownerId: c.user.id, username: d.username, title: d.title, description: d.description || null, instagram: d.instagram || null, telegram: d.telegram || null, shippingFeeToman: d.shippingFeeToman ?? 0 } });
      await tx.subscription.create({ data: { userId: c.user.id, planId: free.id, endsAt: new Date(Date.now() + 365 * 864e5) } });
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return fail("این نام کاربری فروشگاه قبلاً گرفته شده است.", 409);
    console.error(e);
    return fail("خطای سرور. دوباره تلاش کنید.", 500);
  }
  await audit("STORE_CREATED", req, c.user.id);
  return ok({ username: d.username });
}

export async function PATCH(req: Request) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const p = storeUpdateSchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  const d = p.data;
  const methods = d.shippingMethods;
  await db.store.update({
    where: { id: c.store.id },
    data: {
      title: d.title, description: d.description || null, instagram: d.instagram || null, telegram: d.telegram || null,
      ...(d.contactPhone !== undefined ? { contactPhone: d.contactPhone || null } : {}),
      ...(d.contactEmail !== undefined ? { contactEmail: d.contactEmail || null } : {}),
      ...(d.themeColor ? { themeColor: d.themeColor } : {}),
      ...(methods ? { shippingMethods: methods, shippingFeeToman: methods[0]?.feeToman ?? 0 } : d.shippingFeeToman !== undefined ? { shippingFeeToman: d.shippingFeeToman } : {}),
    },
  });
  return ok();
}
