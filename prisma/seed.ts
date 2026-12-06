import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
// داده‌ی نمایشی نباید روی دیتابیس واقعی اجرا شود (کاربر مدیر و فروشنده‌ی نمونه می‌سازد). برای production از db:bootstrap استفاده کنید.
const host = (() => { try { return new URL(process.env.DATABASE_URL ?? "").hostname; } catch { return ""; } })();
if (!["localhost", "127.0.0.1", "postgres", "db"].includes(host) && process.env.ALLOW_DEMO_SEED !== "true") {
  console.error("seed فقط روی دیتابیس محلی اجرا می‌شود. برای production: npm run db:bootstrap"); process.exit(1);
}

async function main() {
  const plans = [
    { slug: "free", name: "رایگان", priceToman: 0, maxProducts: 10, allowOnline: false, advancedReports: false, features: ["فروشگاه اختصاصی", "کارت‌به‌کارت"] },
    { slug: "pro", name: "حرفه‌ای", priceToman: 99000, maxProducts: 100, allowOnline: true, advancedReports: false, features: ["درگاه پرداخت", "گزارش فروش"] },
    { slug: "advanced", name: "پیشرفته", priceToman: 199000, maxProducts: 1000, allowOnline: true, advancedReports: true, features: ["گزارش‌های پیشرفته", "پشتیبانی ویژه"] },
  ];
  for (const p of plans) await db.plan.upsert({ where: { slug: p.slug }, update: {}, create: p });

  // ورود فقط با OTP است. شماره‌ها آزمایشی‌اند؛ برای ورود ادمین در محیط واقعی شماره را عوض کنید.
  await db.user.upsert({ where: { phone: "09120000000" }, update: {}, create: { name: "مدیر سیستم", phone: "09120000000", role: "ADMIN" } });
  const seller = await db.user.upsert({ where: { phone: "09121111111" }, update: {}, create: { name: "سارا احمدی", phone: "09121111111", role: "SELLER" } });
  const store = await db.store.upsert({
    where: { username: "sara-craft" }, update: {},
    create: { ownerId: seller.id, username: "sara-craft", title: "کرفت سارا", description: "جواهرات و اکسسوری دست‌ساز", instagram: "sara.craft" },
  });
  // نمونه: فروشنده‌ی آزمایشی پلن حرفه‌ای دارد تا پرداخت آنلاین آزمایشی قابل تست باشد (فروشنده‌های جدید رایگان‌اند)
  const pro = await db.plan.findUnique({ where: { slug: "pro" } });
  if (pro && (await db.subscription.count({ where: { userId: seller.id } })) === 0)
    await db.subscription.create({ data: { userId: seller.id, planId: pro.id, endsAt: new Date(Date.now() + 365 * 864e5) } });
  const cat = await db.category.upsert({
    where: { storeId_slug: { storeId: store.id, slug: "gardan-band" } }, update: {},
    create: { storeId: store.id, name: "گردنبند", slug: "gardan-band" },
  });
  if ((await db.product.count({ where: { storeId: store.id } })) === 0) {
    await db.product.createMany({ data: [
      { storeId: store.id, categoryId: cat.id, name: "گردنبند نقره طرح ماه", description: "دست‌ساز، آبکاری ضدحساسیت", priceToman: 890000, salePriceToman: 790000, stock: 12 },
      { storeId: store.id, categoryId: cat.id, name: "گردنبند سنگ فیروزه", description: "فیروزه نیشابور", priceToman: 1250000, stock: 5 },
    ] });
  }
}
main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
