import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

/** راه‌اندازی امن production: فقط پلن‌ها و مدیر اول (بدون داده‌ی نمایشی). ADMIN_PHONE=09xxxxxxxxx npm run db:bootstrap */
async function main() {
  const phone = (process.env.ADMIN_PHONE ?? "").trim();
  if (!/^09\d{9}$/.test(phone)) throw new Error("ADMIN_PHONE باید شماره موبایل معتبر (09xxxxxxxxx) باشد.");
  // پلن‌های پولی تا تعیین قیمت واقعی توسط مدیر (/admin/plans) غیرفعال‌اند.
  const plans = [
    { slug: "free", name: "رایگان", priceToman: 0, maxProducts: 10, allowOnline: false, advancedReports: false, isActive: true, features: ["فروشگاه اختصاصی", "کارت‌به‌کارت"] },
    { slug: "pro", name: "حرفه‌ای", priceToman: 0, maxProducts: 100, allowOnline: true, advancedReports: false, isActive: false, features: ["درگاه پرداخت", "گزارش فروش"] },
    { slug: "advanced", name: "پیشرفته", priceToman: 0, maxProducts: 1000, allowOnline: true, advancedReports: true, isActive: false, features: ["گزارش‌های پیشرفته", "پشتیبانی ویژه"] },
  ];
  for (const p of plans) await db.plan.upsert({ where: { slug: p.slug }, update: {}, create: p });
  // اگر این شماره قبلاً فروشنده بوده، نقشش به مدیر تغییر می‌کند
  await db.user.upsert({ where: { phone }, update: { role: "ADMIN" }, create: { phone, name: "مدیر سیستم", role: "ADMIN" } });
  console.log("انجام شد: پلن‌ها و مدیر اول ساخته/تأیید شد. قیمت پلن‌های پولی را در /admin/plans تعیین و فعال کنید.");
}
main().then(() => db.$disconnect()).catch(async (e) => { console.error(e.message); await db.$disconnect(); process.exit(1); });
