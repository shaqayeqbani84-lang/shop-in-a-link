import Link from "next/link";
import { ShoppingBag, UserRound, Plus, Rocket, Play, Store, Package, TrendingUp, Headphones, UserPlus, Share2, Check, ArrowLeft, Send, Instagram, Linkedin } from "lucide-react";
import { db } from "@/lib/db";
import { toFaDigits } from "@/lib/format";
import NewsletterForm from "@/components/NewsletterForm";
import MobileMenu from "@/components/MobileMenu";
import ProductCard from "@/components/store/ProductCard";

export const dynamic = "force-dynamic";

const nav = [["صفحه اصلی", "/"], ["امکانات", "/features"], ["تعرفه‌ها", "/pricing"], ["راهنما", "/help"], ["پشتیبانی", "/support"]];
const features = [
  [Store, "فروشگاه اختصاصی", "با لینک دلخواه خودت"],
  [Package, "مدیریت محصولات", "به‌سادگی و سرعت"],
  [TrendingUp, "گزارش فروش", "بررسی عملکرد فروشگاه"],
  [Headphones, "پشتیبانی حرفه‌ای", "همیشه در کنار شما هستیم"],
] as const;
const steps = [
  [UserPlus, "ثبت‌نام کن", "در چند ثانیه حساب بساز."],
  [Package, "محصولاتت رو اضافه کن", "عکس و توضیحات رو وارد کن."],
  [Share2, "لینک فروشگاه رو منتشر کن", "و سفارش بگیر."],
] as const;
const faqs = [
  ["چطور فروشگاه بسازم؟", "ثبت‌نام کنید، نام کاربری فروشگاه را انتخاب کنید و محصولاتتان را اضافه کنید. لینک شما بلافاصله آماده است."],
  ["آیا پرداخت آنلاین امن است؟", "پرداخت از طریق درگاه رسمی و با تأیید سمت سرور انجام می‌شود. اتصال به درگاه واقعی نیاز به مرچنت‌کد شما دارد."],
  ["چطور سفارش‌ها رو مدیریت کنم؟", "از پنل فروشنده می‌توانید وضعیت هر سفارش را تغییر دهید و مشتری آن را پیگیری می‌کند."],
];
const fallbackPlans = [
  { slug: "free", name: "رایگان", priceToman: 0, sub: "شروع حرفه‌ای با امکانات پایه", items: ["ساخت فروشگاه", "افزودن تا ۱۰ محصول", "دریافت سفارش"] },
  { slug: "pro", name: "حرفه‌ای", priceToman: 99000, sub: "مناسب برای کسب‌وکارهای در حال رشد", items: ["مدیریت پیشرفته سفارش‌ها", "افزایش فروش", "شخصی‌سازی فروشگاه"] },
  { slug: "advanced", name: "تجاری", priceToman: 199000, sub: "برای کسب‌وکارهای بزرگ‌تر", items: ["گزارش‌های پیشرفته", "پشتیبانی ویژه", "امکانات بیشتر"] },
];

export default async function Home() {
  const dbPlans = await db.plan.findMany({ where: { isActive: true }, orderBy: { priceToman: "asc" } }).catch(() => []);
  const featured = await db.store.findMany({
    where: { featured: true, isActive: true, products: { some: { isActive: true } } }, orderBy: { createdAt: "asc" }, take: 3,
    include: { products: { where: { isActive: true }, take: 4, orderBy: { createdAt: "asc" }, include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } } },
  }).catch(() => []);
  const plans = fallbackPlans.map((f) => {
    const d = dbPlans.find((p) => p.slug === f.slug);
    return d ? { ...f, name: d.name, priceToman: d.priceToman } : f;
  });

  return (
    <div className="bg-gradient-to-b from-cream-100 to-cream-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" dir="ltr" className="flex items-center gap-2 text-xl font-extrabold text-cocoa-900"><ShoppingBag className="size-7" aria-hidden />Shop-in-a-Link</Link>
        <nav aria-label="منوی اصلی" className="hidden gap-7 text-sm font-medium md:flex">
          {nav.map(([t, h], i) => <Link key={h} href={h} className={i === 0 ? "border-b-2 border-clay-500 pb-1" : "hover:text-clay-500"}>{t}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <MobileMenu items={nav as unknown as string[][]} />
          <Link href="/login" className="btn btn-ghost !px-4"><UserRound className="size-4" aria-hidden />ورود</Link>
          <Link href="/register" className="btn btn-primary"><Plus className="size-4" aria-hidden />ساخت فروشگاه</Link>
        </div>
      </header>

      <section id="main" className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-8 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.5] md:text-5xl">فروشگاهت رو بساز؛<br /><span className="text-clay-500">فقط با یک لینک!</span></h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-cocoa-700">محصولاتت رو یکجا نمایش بده، سفارش بگیر و فروشگاهت رو بدون نیاز به دانش فنی مدیریت کن.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-primary"><Rocket className="size-4" aria-hidden />ساخت فروشگاه رایگان</Link>
            <Link href={featured[0] ? `/store/${featured[0].username}` : "/features"} className="btn btn-ghost"><Play className="size-4" aria-hidden />مشاهده نمونه فروشگاه</Link>
          </div>
        </div>
        <img src="/images/hero-showcase.webp" alt="نمونه فروشگاه اینترنتی Shop-in-a-Link روی موبایل کنار کیف و سبد خرید" width={1200} height={675} fetchPriority="high" className="mx-auto w-full max-w-xl rounded-3xl shadow-soft" />
      </section>

      <section className="mx-auto max-w-6xl px-5">
        <ul className="grid gap-5 rounded-3xl bg-white/90 p-6 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
          {features.map(([Icon, t, d]) => (
            <li key={t} className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-cream-100"><Icon className="size-6 text-clay-500" aria-hidden /></span>
              <div><h3 className="font-bold">{t}</h3><p className="text-xs text-cocoa-700">{d}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <SectionTitle>شروع کار فقط در سه مرحله</SectionTitle>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map(([Icon, t, d], i) => (
            <li key={t} className="relative flex items-center gap-4 rounded-2xl bg-white/90 p-5 shadow-soft">
              <span className="absolute -top-3 start-1/2 grid size-7 -translate-x-1/2 place-items-center rounded-full bg-clay-400 text-sm font-bold text-white">{toFaDigits(i + 1)}</span>
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-cream-100"><Icon className="size-6 text-clay-500" aria-hidden /></span>
              <div><h3 className="font-bold">{t}</h3><p className="text-sm text-cocoa-700">{d}</p></div>
              {i < 2 && <ArrowLeft className="absolute -start-4 hidden size-5 text-cocoa-700 md:block" aria-hidden />}
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14" aria-label="پیش‌نمایش پنل مدیریت">
        <SectionTitle>پنل مدیریت ساده و کامل</SectionTitle>
        <PanelPreview />
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-14">
          <SectionTitle>نمونه فروشگاه‌ها</SectionTitle>
          <div className="space-y-8">
            {featured.map((s) => (
              <div key={s.id} className="overflow-hidden rounded-3xl bg-white shadow-soft">
                <div className="relative h-32 bg-gradient-to-l from-cream-300 to-cream-200 md:h-40">
                  {s.bannerUrl && <img src={s.bannerUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
                  <div className="absolute inset-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/50 to-transparent p-4 text-white">
                    <div className="flex items-center gap-3">{s.logoUrl && <img src={s.logoUrl} alt="" loading="lazy" className="size-12 rounded-full border-2 border-white object-cover" />}<div><h3 className="text-lg font-extrabold">{s.title}</h3>{s.description && <p className="text-xs text-white/90">{s.description}</p>}</div></div>
                    <Link href={`/store/${s.username}`} className="btn btn-primary !py-2 text-xs">مشاهده فروشگاه</Link>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-4">{s.products.map((pr) => <ProductCard key={pr.id} slug={s.username} p={pr} />)}</div>
              </div>))}
          </div>
        </section>)}

      <section className="mx-auto max-w-6xl px-5 pb-14">
        <SectionTitle>پلن‌های اشتراک</SectionTitle>
        <p className="-mt-3 mb-8 text-center text-sm text-cocoa-700">با توجه به نیاز، پلن مورد نظرت رو انتخاب کن.</p>
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((p) => {
            const hot = p.slug === "pro";
            return (
              <article key={p.slug} className={`relative rounded-3xl bg-white p-7 shadow-soft ${hot ? "ring-2 ring-clay-400" : ""}`}>
                {hot && <span className="absolute -top-3 start-6 rounded-full bg-cream-300 px-4 py-1 text-xs font-bold">محبوب‌ترین</span>}
                <h3 className="text-lg font-bold">پلن {p.name}</h3>
                <p className="mt-1 text-xs text-cocoa-700">{p.sub}</p>
                <p className="my-5 text-3xl font-extrabold">
                  {p.priceToman === 0 ? "رایگان" : <>{toFaDigits(p.priceToman.toLocaleString("en-US"))} <span className="text-xs font-medium">تومان / ماه</span></>}
                </p>
                <ul className="mb-6 space-y-2 text-sm">
                  {p.items.map((it) => <li key={it} className="flex items-center gap-2"><Check className="size-4" aria-hidden />{it}</li>)}
                </ul>
                <Link href={`/register?plan=${p.slug}`} className={`btn w-full ${hot ? "btn-primary" : "btn-ghost"}`}>{p.priceToman === 0 ? "شروع رایگان" : "انتخاب این پلن"}</Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 pb-16 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-3xl bg-gradient-to-l from-cream-300 to-cream-200 p-7">
          <div>
            <h3 className="text-xl font-extrabold">آماده‌ای فروشگاهت رو بسازی؟</h3>
            <p className="mt-2 text-sm text-cocoa-700">از همین حالا شروع کن و فروشت رو چند برابر کن.</p>
            <Link href="/register" className="btn btn-primary mt-5"><Rocket className="size-4" aria-hidden />ساخت فروشگاه رایگان</Link>
          </div>
          <img src="/images/banner-fashion.webp" alt="" width={900} height={506} loading="lazy" className="hidden h-32 w-52 shrink-0 rounded-2xl object-cover sm:block" />
        </div>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="rounded-2xl bg-white/90 px-5 py-4 shadow-soft">
              <summary className="flex items-center justify-between font-bold">{q}<Plus className="faq-plus size-4 transition" aria-hidden /></summary>
              <p className="mt-3 text-sm leading-7 text-cocoa-700">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="bg-cocoa-900 text-cream-100">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-4">
          <div>
            <p dir="ltr" className="flex items-center gap-2 text-lg font-extrabold"><ShoppingBag className="size-6" aria-hidden />Shop-in-a-Link</p>
            <p className="mt-2 text-xs text-cream-200">فروشگاه، فقط با یک لینک</p>
            <div className="mt-4 flex gap-3" aria-label="شبکه‌های اجتماعی">
              <a href="#" aria-label="تلگرام"><Send className="size-5" /></a>
              <a href="#" aria-label="اینستاگرام"><Instagram className="size-5" /></a>
              <a href="#" aria-label="لینکدین"><Linkedin className="size-5" /></a>
            </div>
          </div>
          <FooterCol title="لینک‌های مفید" links={[["صفحه اصلی", "/"], ["امکانات", "/features"], ["تعرفه‌ها", "/pricing"], ["راهنما", "/help"]]} />
          <FooterCol title="پشتیبانی" links={[["سؤالات متداول", "/help"], ["تماس با ما", "/support"], ["ارسال تیکت", "/support"]]} />
          <div>
            <h4 className="mb-3 font-bold">با ما در ارتباط باشید</h4>
            <p className="mb-3 text-xs leading-6 text-cream-200">برای دریافت جدیدترین اخبار، ایمیل خود را وارد کنید.</p>
            <NewsletterForm />
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 py-4 text-xs text-cream-200">
            <span>© تمامی حقوق محفوظ است — Shop-in-a-Link</span>
            <span className="flex gap-4"><Link href="/terms">قوانین و مقررات</Link><Link href="/privacy">حریم خصوصی</Link></span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-center gap-4">
      <span className="h-px flex-1 bg-cocoa-700/30" /><h2 className="text-2xl font-extrabold">{children}</h2><span className="h-px flex-1 bg-cocoa-700/30" />
    </div>
  );
}
function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h4 className="mb-3 font-bold">{title}</h4>
      <ul className="space-y-2 text-sm text-cream-200">{links.map(([t, h]) => <li key={t}><Link href={h} className="hover:text-white">{t}</Link></li>)}</ul>
    </div>
  );
}

/** پیش‌نمایش ثابت و نمونه‌ی پنل فروشنده (اعداد نمایشی‌اند و داده‌ی واقعی نیستند). */
function PanelPreview() {
  const bars = [30, 45, 38, 60, 52, 75, 68, 90];
  return (
    <div aria-hidden className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-cocoa-700/10 bg-white shadow-soft">
      <div className="flex">
        <div className="hidden w-40 shrink-0 space-y-2 border-e border-cocoa-700/10 p-4 text-xs sm:block">{["داشبورد", "محصولات", "سفارش‌ها", "گزارش‌ها", "تنظیمات"].map((t, i) => <p key={t} className={`rounded-lg px-3 py-2 ${i === 0 ? "bg-cream-200 font-bold" : "text-cocoa-700"}`}>{t}</p>)}</div>
        <div className="flex-1 space-y-4 p-5">
          <div className="grid grid-cols-3 gap-3 text-center text-xs">{[["سفارش جدید", "۱۲"], ["محصولات", "۴۸"], ["فروش امروز", "۲٫۴ م"]].map(([t, v]) => <div key={t} className="rounded-xl bg-cream-100 p-3"><p className="text-cocoa-700">{t}</p><p className="text-lg font-extrabold">{v}</p></div>)}</div>
          <div className="flex h-24 items-end gap-2">{bars.map((h, i) => <div key={i} className="flex-1 rounded-t bg-clay-400" style={{ height: `${h}%` }} />)}</div>
          <p className="text-center text-[11px] text-cocoa-700">نمونه‌ی نمایشی</p>
        </div>
      </div>
    </div>
  );
}
