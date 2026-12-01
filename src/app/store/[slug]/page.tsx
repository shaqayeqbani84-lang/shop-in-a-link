import Link from "next/link";
import ProductCard from "@/components/store/ProductCard";
import { ButtonLink, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getStore } from "@/lib/storefront";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: { slug: string } }) {
  const store = await getStore(params.slug);
  const [cats, products] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id, products: { some: { isActive: true } } }, orderBy: { name: "asc" } }),
    db.product.findMany({ where: { storeId: store.id, isActive: true }, orderBy: { createdAt: "desc" }, take: 8, include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } }),
  ]);
  const base = `/store/${store.username}`;
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-l from-cream-300 to-cream-200 p-8">
        <h1 className="text-3xl font-extrabold">{store.title}</h1>
        {store.description && <p className="mt-2 max-w-xl text-cocoa-700">{store.description}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ButtonLink href={`${base}/products`}>مشاهده محصولات</ButtonLink>
          {store.instagram && <a dir="ltr" className="text-sm underline" href={`https://instagram.com/${store.instagram}`} rel="noopener noreferrer" target="_blank">@{store.instagram}</a>}
          {store.telegram && <a dir="ltr" className="text-sm underline" href={`https://t.me/${store.telegram}`} rel="noopener noreferrer" target="_blank">@{store.telegram}</a>}
        </div>
      </section>
      {cats.length > 0 && <nav aria-label="دسته‌بندی‌ها" className="flex flex-wrap gap-2">{cats.map((c) => <Link key={c.id} href={`${base}/products?category=${encodeURIComponent(c.slug)}`} className="rounded-full bg-white px-4 py-2 text-sm shadow-soft">{c.name}</Link>)}</nav>}
      <section><h2 className="mb-4 text-xl font-extrabold">جدیدترین محصولات</h2>
        {products.length === 0 ? <EmptyState title="هنوز محصولی ثبت نشده" text="به‌زودی محصولات این فروشگاه اضافه می‌شود." /> :
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{products.map((p) => <ProductCard key={p.id} slug={store.username} p={p} />)}</div>}
      </section>
    </div>
  );
}
