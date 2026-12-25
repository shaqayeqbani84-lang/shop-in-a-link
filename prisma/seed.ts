import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
// داده‌ی نمایشی نباید روی دیتابیس واقعی اجرا شود (کاربر مدیر و فروشنده‌ی نمونه می‌سازد). برای production از db:bootstrap استفاده کنید.
const host = (() => { try { return new URL(process.env.DATABASE_URL ?? "").hostname; } catch { return ""; } })();
if (!["localhost", "127.0.0.1", "postgres", "db"].includes(host) && process.env.ALLOW_DEMO_SEED !== "true") {
  console.error("seed فقط روی دیتابیس محلی اجرا می‌شود. برای production: npm run db:bootstrap"); process.exit(1);
}

type V = { color?: string; size?: string; stock: number; extra?: number };
type P = { name: string; description: string; cat: string; price: number; sale?: number; stock: number; img: string; variants?: V[] };
type S = { phone: string; owner: string; username: string; title: string; description: string; instagram: string; categories: [string, string][]; products: P[] };
const sizes = (arr: string[], stock = 3): V[] => arr.map((size) => ({ size, stock }));

// ورود فروشنده‌ها فقط با OTP است (رمزی وجود ندارد). شماره‌ها و کارت آزمایشی‌اند.
const STORES: S[] = [
  { phone: "09121111111", owner: "سارا احمدی", username: "sara-craft", title: "بوتیک سارا", description: "کیف، کفش، پوشاک و لوازم آرایشی منتخب", instagram: "sara.craft",
    categories: [["bags-shoes", "کیف و کفش"], ["clothing", "پوشاک"], ["beauty", "آرایشی و عطر"]],
    products: [
      { name: "کیف دستی چرم بژ", description: "کیف دستی با بند بلند و قفل طلایی", cat: "bags-shoes", price: 2450000, sale: 2190000, stock: 6, img: "/demo/handbag.webp" },
      { name: "کفش کتانی بژ و سفید", description: "کفش روزمره با زیره راحت", cat: "bags-shoes", price: 1890000, stock: 10, img: "/demo/sneakers.webp", variants: sizes(["39", "40", "41"]) },
      { name: "ست عطر و لوازم آرایش", description: "عطر، کرم پودر، رژلب و براش", cat: "beauty", price: 1350000, stock: 8, img: "/demo/cosmetics.webp" },
      { name: "ست ژاکت و شال بژ", description: "ژاکت سفید و شال پشمی", cat: "clothing", price: 3200000, sale: 2900000, stock: 4, img: "/demo/outfit.webp" },
    ] },
  { phone: "09122222222", owner: "نگین کریمی", username: "beauty-house", title: "خانه زیبایی", description: "عطر، آرایش و مراقبت پوست اورجینال", instagram: "beautyhouse_demo",
    categories: [["perfume", "عطر"], ["makeup", "آرایش"], ["skin", "مراقبت پوست"]],
    products: [
      { name: "عطر زنانه کریستال ۱۰۰ میل", description: "رایحه گرم و شیرین، ماندگاری بالا", cat: "perfume", price: 2850000, sale: 2590000, stock: 9, img: "/demo/perfume.webp" },
      { name: "ست رژلب و کرم پودر", description: "کرم پودر مات با رژلب رزی", cat: "makeup", price: 1240000, stock: 12, img: "/demo/foundation.webp" },
      { name: "براش پودر موی طبیعی", description: "دسته طلایی، موی نرم", cat: "makeup", price: 460000, stock: 20, img: "/demo/brush.webp" },
      { name: "پنکک آینه‌دار", description: "پنکک فشرده با آینه", cat: "makeup", price: 780000, sale: 690000, stock: 15, img: "/demo/compact.webp" },
      { name: "کرم مرطوب‌کننده ۵۰ میل", description: "مناسب انواع پوست", cat: "skin", price: 590000, stock: 18, img: "/demo/cream.webp" },
    ] },
  { phone: "09123333333", owner: "مهسا رضایی", username: "mode-beige", title: "مد بژ", description: "پوشاک کلاسیک و خنثی برای هر روز", instagram: "mode.beige.demo",
    categories: [["jackets", "ژاکت و مانتو"], ["shirts", "پیراهن"], ["accessories", "اکسسوری"]],
    products: [
      { name: "ژاکت رسمی سفید", description: "ژاکت تک‌دکمه با دوخت تمیز", cat: "jackets", price: 3450000, stock: 9, img: "/demo/blazer.webp", variants: sizes(["S", "M", "L"]) },
      { name: "شال پشمی بژ", description: "شال ریشه‌دار نرم و گرم", cat: "accessories", price: 890000, sale: 790000, stock: 14, img: "/demo/scarf.webp" },
      { name: "پیراهن سفید کلاسیک", description: "پارچه نخی، مناسب محل کار", cat: "shirts", price: 1650000, stock: 9, img: "/demo/shirt.webp", variants: sizes(["S", "M", "L"]) },
      { name: "مانتو کتی بژ", description: "کتی بژ با برش مدرن", cat: "jackets", price: 2790000, sale: 2490000, stock: 6, img: "/demo/jacket.webp", variants: sizes(["M", "L"]) },
    ] },
  { phone: "09124444444", owner: "امیر حسینی", username: "bag-shoe-arena", title: "کیف و کفش آرنا", description: "کیف و کفش چرم و کتانی", instagram: "bagshoe.arena",
    categories: [["bags", "کیف"], ["shoes", "کفش"], ["sets", "ست"]],
    products: [
      { name: "کیف مجلسی قفل‌دار بژ", description: "کیف شیک با قفل طلایی", cat: "bags", price: 2150000, stock: 7, img: "/demo/bag-detail.webp" },
      { name: "کتانی سفید بژ مدل A", description: "سبک و راحت", cat: "shoes", price: 1790000, stock: 12, img: "/demo/shoe-a.webp", variants: sizes(["38", "39", "40", "41"]) },
      { name: "کتانی سفید بژ مدل B", description: "زیره ضخیم و مقاوم", cat: "shoes", price: 1890000, sale: 1690000, stock: 9, img: "/demo/shoe-b.webp", variants: sizes(["39", "40", "41"]) },
      { name: "ست کیف و کفش بژ", description: "کیف دستی و کفش کتانی هم‌رنگ", cat: "sets", price: 3790000, sale: 3490000, stock: 5, img: "/demo/bag-shoe-set.webp" },
    ] },
  { phone: "09125555555", owner: "سحر محمدی", username: "gift-decor", title: "هدیه و دکور", description: "هدیه‌های شیک و دکور خانه", instagram: "gift.decor.demo",
    categories: [["gifts", "هدیه و بسته‌بندی"], ["decor", "دکور"]],
    products: [
      { name: "جعبه هدیه ربان‌دار", description: "جعبه سفید با ربان طلایی", cat: "gifts", price: 320000, stock: 25, img: "/demo/gift.webp" },
      { name: "کیسه خرید کاغذی لوکس (بسته ۱۰ عددی)", description: "دسته طناب قهوه‌ای", cat: "gifts", price: 450000, stock: 30, img: "/demo/shopbag.webp" },
      { name: "سبد خرید دکوری طلایی", description: "مینیاتوری برای ویترین و دکور", cat: "decor", price: 980000, sale: 890000, stock: 8, img: "/demo/cart.webp" },
      { name: "گلدان سرامیکی راه‌راه با گل خشک", description: "سرامیک سفید، ارتفاع ۲۵ سانت", cat: "decor", price: 720000, stock: 11, img: "/demo/vase-ribbed.webp" },
      { name: "گلدان سفید با شاخه گل خشک", description: "گلدان مات و شاخه طبیعی", cat: "decor", price: 640000, sale: 580000, stock: 10, img: "/demo/vase-white.webp" },
    ] },
];

const SHIP = (post: number, courier: number) => [{ id: "post", name: "پست پیشتاز", feeToman: post }, { id: "courier", name: "پیک موتوری (شهر تهران)", feeToman: courier }, { id: "pickup", name: "تحویل حضوری", feeToman: 0 }];
const EXTRA: Record<string, { themeColor: string; contactPhone: string; contactEmail?: string; banner: string; logo: string; ship: ReturnType<typeof SHIP> }> = {
  "sara-craft": { themeColor: "brown", contactPhone: "02112345601", banner: "/demo/banner-sara.webp", logo: "/demo/handbag.webp", ship: SHIP(60000, 90000) },
  "beauty-house": { themeColor: "rose", contactPhone: "02112345602", contactEmail: "info@beauty-house.example", banner: "/demo/banner-beauty.webp", logo: "/demo/perfume.webp", ship: SHIP(55000, 85000) },
  "mode-beige": { themeColor: "forest", contactPhone: "02112345603", banner: "/demo/banner-mode.webp", logo: "/demo/scarf.webp", ship: SHIP(65000, 95000) },
  "bag-shoe-arena": { themeColor: "navy", contactPhone: "02112345604", banner: "/demo/banner-arena.webp", logo: "/demo/shoe-a.webp", ship: SHIP(70000, 100000) },
  "gift-decor": { themeColor: "plum", contactPhone: "02112345605", contactEmail: "hello@gift-decor.example", banner: "/demo/banner-gift.webp", logo: "/demo/gift.webp", ship: SHIP(50000, 80000) },
};

async function main() {
  const plans = [
    { slug: "free", name: "رایگان", priceToman: 0, maxProducts: 10, allowOnline: false, advancedReports: false, features: ["فروشگاه اختصاصی", "کارت‌به‌کارت"] },
    { slug: "pro", name: "حرفه‌ای", priceToman: 99000, maxProducts: 100, allowOnline: true, advancedReports: false, features: ["درگاه پرداخت", "گزارش فروش"] },
    { slug: "advanced", name: "پیشرفته", priceToman: 199000, maxProducts: 1000, allowOnline: true, advancedReports: true, features: ["گزارش‌های پیشرفته", "پشتیبانی ویژه"] },
  ];
  for (const p of plans) await db.plan.upsert({ where: { slug: p.slug }, update: {}, create: p });
  const pro = await db.plan.findUnique({ where: { slug: "pro" } });

  await db.user.upsert({ where: { phone: "09120000000" }, update: {}, create: { name: "مدیر سیستم", phone: "09120000000", role: "ADMIN" } });

  for (const s of STORES) {
    const owner = await db.user.upsert({ where: { phone: s.phone }, update: {}, create: { name: s.owner, phone: s.phone, role: "SELLER" } });
    const x = EXTRA[s.username];
    const base = {
      title: s.title, description: s.description, instagram: s.instagram, cardNumber: "4111111111111111", cardHolder: s.owner,
      themeColor: x.themeColor, contactPhone: x.contactPhone, contactEmail: x.contactEmail ?? null, logoUrl: x.logo, bannerUrl: x.banner,
      shippingMethods: x.ship, shippingFeeToman: x.ship[0].feeToman, featured: true,
    };
    const store = await db.store.upsert({ where: { username: s.username }, update: base, create: { ownerId: owner.id, username: s.username, ...base } });
    // فروشنده‌های نمونه پلن حرفه‌ای دارند تا پرداخت آنلاین آزمایشی قابل تست باشد (فروشنده‌ی جدید واقعی رایگان است)
    if (pro && (await db.subscription.count({ where: { userId: owner.id } })) === 0)
      await db.subscription.create({ data: { userId: owner.id, planId: pro.id, endsAt: new Date(Date.now() + 365 * 864e5) } });
    if (s.username === "sara-craft")
      await db.product.deleteMany({ where: { storeId: store.id, name: { in: ["گردنبند نقره طرح ماه", "گردنبند سنگ فیروزه"] }, orderItems: { none: {} } } });
    const cats: Record<string, string> = {};
    for (const [slug, name] of s.categories) cats[slug] = (await db.category.upsert({ where: { storeId_slug: { storeId: store.id, slug } }, update: {}, create: { storeId: store.id, name, slug } })).id;
    for (const p of s.products) {
      if (await db.product.findFirst({ where: { storeId: store.id, name: p.name } })) continue; // اجرای مجدد seed تکراری نمی‌سازد
      const stock = p.variants ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock;
      await db.product.create({ data: {
        storeId: store.id, categoryId: cats[p.cat], name: p.name, description: p.description, priceToman: p.price, salePriceToman: p.sale ?? null, stock,
        images: { create: [{ url: p.img }] },
        ...(p.variants ? { variants: { create: p.variants.map((v) => ({ color: v.color ?? null, size: v.size ?? null, stock: v.stock, extraPriceToman: v.extra ?? 0 })) } } : {}),
      } });
    }
  }
}
main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
