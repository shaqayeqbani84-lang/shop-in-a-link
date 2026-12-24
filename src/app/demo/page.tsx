import Link from "next/link";
import { notFound } from "next/navigation";
import PublicShell from "@/components/PublicShell";
import ProductCard from "@/components/store/ProductCard";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "فروشگاه‌های نمونه | Shop-in-a-Link", robots: { index: false } };

/** فهرست فروشگاه‌های نمونه (فقط توسعه؛ در production وجود ندارد چون فهرست عمومی فروشگاه‌ها در مشخصات نیست). */
export default async function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  const stores = await db.store.findMany({
    where: { isActive: true, products: { some: { isActive: true } } }, orderBy: { createdAt: "asc" }, take: 50,
    include: { products: { where: { isActive: true }, take: 4, orderBy: { createdAt: "asc" }, include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } } },
  });
  return (
    <PublicShell title="فروشگاه‌های نمونه">
      <p className="mb-6 text-sm text-cocoa-700">این صفحه فقط در حالت توسعه نمایش داده می‌شود. داده‌ها نمایشی‌اند (با <span dir="ltr">npm run db:seed</span>).</p>
      <div className="space-y-10">
        {stores.map((s) => (
          <section key={s.id}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><div><h2 className="text-xl font-extrabold">{s.title}</h2><p className="text-sm text-cocoa-700">{s.description}</p></div>
              <Link href={`/store/${s.username}`} className="text-sm font-bold underline">مشاهده فروشگاه</Link></div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{s.products.map((p) => <ProductCard key={p.id} slug={s.username} p={p} />)}</div>
          </section>))}
        {stores.length === 0 && <p>هنوز فروشگاهی وجود ندارد. دستور seed را اجرا کنید.</p>}
      </div>
    </PublicShell>
  );
}
