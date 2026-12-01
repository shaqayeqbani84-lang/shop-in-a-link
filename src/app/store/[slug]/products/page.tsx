import Link from "next/link";
import type { Prisma } from "@prisma/client";
import ProductCard from "@/components/store/ProductCard";
import { Button, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { getStore } from "@/lib/storefront";
export const dynamic = "force-dynamic";
const PER = 24;

export default async function Page({ params, searchParams }: { params: { slug: string }; searchParams: { q?: string; category?: string; stock?: string; sort?: string; page?: string } }) {
  const store = await getStore(params.slug);
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const where: Prisma.ProductWhereInput = {
    storeId: store.id, isActive: true,
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    ...(searchParams.category ? { category: { slug: searchParams.category } } : {}),
    ...(searchParams.stock === "1" ? { stock: { gt: 0 } } : {}),
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput = searchParams.sort === "price_asc" ? { priceToman: "asc" } : searchParams.sort === "price_desc" ? { priceToman: "desc" } : { createdAt: "desc" };
  const [items, total, cats] = await Promise.all([
    db.product.findMany({ where, orderBy, skip: (page - 1) * PER, take: PER, include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } }),
    db.product.count({ where }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" } }),
  ]);
  const link = (p: number) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries({ ...searchParams, page: String(p) })) if (v) u.set(k, v); return `/store/${store.username}/products?${u}`; };
  const inp = "rounded-xl border border-cocoa-700/25 bg-white px-3 py-2 text-sm";
  return (
    <div className="space-y-6">
      <form method="get" className="flex flex-wrap items-end gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="جست‌وجو در محصولات" aria-label="جست‌وجو" className={`${inp} flex-1 min-w-[160px]`} />
        <select name="category" defaultValue={searchParams.category ?? ""} aria-label="دسته‌بندی" className={inp}><option value="">همه دسته‌ها</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
        <select name="sort" defaultValue={searchParams.sort ?? ""} aria-label="مرتب‌سازی" className={inp}><option value="">جدیدترین</option><option value="price_asc">ارزان‌ترین</option><option value="price_desc">گران‌ترین</option></select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="stock" value="1" defaultChecked={searchParams.stock === "1"} className="size-4" />فقط موجود</label>
        <Button type="submit">اعمال</Button>
      </form>
      {items.length === 0 ? <EmptyState title="محصولی پیدا نشد" text="عبارت جست‌وجو یا فیلترها را تغییر دهید." /> :
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((p) => <ProductCard key={p.id} slug={store.username} p={p} />)}</div>}
      {total > PER && (
        <nav aria-label="صفحه‌بندی" className="flex justify-center gap-3 text-sm">
          {page > 1 && <Link href={link(page - 1)} className="underline">قبلی</Link>}
          {page * PER < total && <Link href={link(page + 1)} className="underline">بعدی</Link>}
        </nav>)}
    </div>
  );
}
