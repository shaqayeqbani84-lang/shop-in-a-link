import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();

async function main() {
  const plans = [
    { slug: "free", name: "رایگان", priceToman: 0, maxProducts: 10, features: ["فروشگاه اختصاصی", "کارت‌به‌کارت"] },
    { slug: "pro", name: "حرفه‌ای", priceToman: 99000, maxProducts: 100, features: ["درگاه پرداخت", "گزارش فروش"] },
    { slug: "advanced", name: "پیشرفته", priceToman: 199000, maxProducts: 1000, features: ["همه امکانات حرفه‌ای", "پشتیبانی اولویت‌دار"] },
  ];
  for (const p of plans) await db.plan.upsert({ where: { slug: p.slug }, update: {}, create: p });

  await db.user.upsert({
    where: { phone: "09120000000" }, update: {},
    create: { name: "مدیر سیستم", phone: "09120000000", role: "ADMIN", passwordHash: await bcrypt.hash("ChangeMe!12345", 12) },
  });
  const seller = await db.user.upsert({
    where: { phone: "09121111111" }, update: {},
    create: { name: "سارا احمدی", phone: "09121111111", role: "SELLER", passwordHash: await bcrypt.hash("Demo!12345", 12) },
  });
  const store = await db.store.upsert({
    where: { username: "sara-craft" }, update: {},
    create: { ownerId: seller.id, username: "sara-craft", title: "کرفت سارا", description: "جواهرات و اکسسوری دست‌ساز", instagram: "sara.craft" },
  });
  const cat = await db.category.upsert({
    where: { storeId_slug: { storeId: store.id, slug: "gardan-band" } }, update: {},
    create: { storeId: store.id, name: "گردنبند", slug: "gardan-band" },
  });
  if ((await db.product.count({ where: { storeId: store.id } })) === 0) {
    await db.product.createMany({ data: [
      { storeId: store.id, categoryId: cat.id, name: "گردنبند نقره طرح ماه", description: "دست‌ساز، آبکاری ضدحساسیت", priceToman: 890000, salePriceToman: 790000, stock: 12 },
      { storeId: store.id, categoryId: cat.id, name: "گردنبند سنگ فیروزه", description: "فیروزه نیشابور", priceToman: 1250000, stock: 5 },
    ]});
  }
}
main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
