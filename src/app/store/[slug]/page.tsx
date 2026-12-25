import Link from "next/link";
import { Mail, Phone, Search } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import { ButtonLink, EmptyState } from "@/components/ui";
import { SALES_STATUSES } from "@/lib/analytics";
import { db } from "@/lib/db";
import { toFaDigits } from "@/lib/format";
import { getStore } from "@/lib/storefront";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: { slug: string } }) {
  const store = await getStore(params.slug);
  const img = { take: 1, orderBy: { sortOrder: "asc" as const } };
  const [cats, newest, sold] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id, products: { some: { isActive: true } } }, orderBy: { name: "asc" } }),
    db.product.findMany({ where: { storeId: store.id, isActive: true }, orderBy: { createdAt: "desc" }, take: 8, include: { images: img } }),
    db.orderItem.groupBy({ by: ["productId"], where: { order: { storeId: store.id, status: { in: [...SALES_STATUSES] }, createdAt: { gte: new Date(Date.now() - 90 * 864e5) } } }, _sum: { quantity: true }, orderBy: { _sum: { quantity: "desc" } }, take: 4 }),
  ]);
  const ids = sold.map((s) => s.productId);
  const bestRaw = ids.length ? await db.product.findMany({ where: { id: { in: ids }, storeId: store.id, isActive: true }, include: { images: img } }) : [];
  const best = ids.map((id) => bestRaw.find((p) => p.id === id)).filter((p): p is (typeof bestRaw)[number] => !!p);
  const base = `/store/${store.username}`;
  const link = "text-sm underline";
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-cream-300 to-cream-200">
        {store.bannerUrl && <img src={store.bannerUrl} alt="" className="absolute inset-0 size-full object-cover" />}
        {store.bannerUrl && <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-black/5" />}
        <div className={`relative flex flex-col gap-4 p-6 md:p-10 ${store.bannerUrl ? "min-h-56 justify-end text-white" : ""}`}>
          <div className="flex items-center gap-4">
            {store.logoUrl && <img src={store.logoUrl} alt={`لوگوی ${store.title}`} className="size-16 rounded-full border-2 border-white object-cover" />}
            <div><h1 className="text-3xl font-extrabold">{store.title}</h1>{store.description && <p className={`mt-1 max-w-xl ${store.bannerUrl ? "text-white/90" : "text-cocoa-700"}`}>{store.description}</p>}</div>
          </div>
          <div className="flex flex-wrap items-center gap-3"><ButtonLink href={`${base}/products`}>مشاهده محصولات</ButtonLink></div>
        </div>
      </section>
      <form action={`${base}/products`} method="get" role="search" className="flex gap-2">
        <input name="q" placeholder="جست‌وجو در محصولات این فروشگاه" aria-label="جست‌وجو" className="min-w-0 flex-1 rounded-xl border border-cocoa-700/25 bg-white px-4 py-3 text-sm" />
        <button className="btn btn-primary" aria-label="جست‌وجو"><Search className="size-4" aria-hidden />جست‌وجو</button>
      </form>
      {cats.length > 0 && <nav aria-label="دسته‌بندی‌ها" className="flex flex-wrap gap-2">{cats.map((c) => <Link key={c.id} href={`${base}/products?category=${encodeURIComponent(c.slug)}`} className="rounded-full bg-white px-4 py-2 text-sm shadow-soft">{c.name}</Link>)}</nav>}
      {best.length > 0 && <section><h2 className="mb-4 text-xl font-extrabold">پرفروش‌ترین‌ها</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{best.map((p) => <ProductCard key={p.id} slug={store.username} p={p} />)}</div></section>}
      <section><h2 className="mb-4 text-xl font-extrabold">جدیدترین محصولات</h2>
        {newest.length === 0 ? <EmptyState title="هنوز محصولی ثبت نشده" text="به‌زودی محصولات این فروشگاه اضافه می‌شود." /> :
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{newest.map((p) => <ProductCard key={p.id} slug={store.username} p={p} />)}</div>}
      </section>
      <section aria-label="راه‌های ارتباطی" className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="mb-3 font-bold">راه‌های ارتباطی</h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {store.contactPhone && <li className="flex items-center gap-2"><Phone className="size-4" aria-hidden /><a dir="ltr" className={link} href={`tel:${store.contactPhone}`}>{toFaDigits(store.contactPhone)}</a></li>}
          {store.contactEmail && <li className="flex items-center gap-2"><Mail className="size-4" aria-hidden /><a dir="ltr" className={link} href={`mailto:${store.contactEmail}`}>{store.contactEmail}</a></li>}
          {store.instagram && <li><a dir="ltr" className={link} href={`https://instagram.com/${store.instagram}`} rel="noopener noreferrer" target="_blank">Instagram: @{store.instagram}</a></li>}
          {store.telegram && <li><a dir="ltr" className={link} href={`https://t.me/${store.telegram}`} rel="noopener noreferrer" target="_blank">Telegram: @{store.telegram}</a></li>}
          {!store.contactPhone && !store.contactEmail && !store.instagram && !store.telegram && <li className="text-sm text-cocoa-700">اطلاعات تماس ثبت نشده است.</li>}
        </ul>
      </section>
    </div>
  );
}
