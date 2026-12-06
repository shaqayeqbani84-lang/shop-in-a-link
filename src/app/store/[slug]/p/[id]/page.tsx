import { notFound } from "next/navigation";
import AddToCart from "@/components/store/AddToCart";
import Price from "@/components/store/Price";
import { db } from "@/lib/db";
import { unitPrice, variantLabel } from "@/lib/pricing";
import { getStore } from "@/lib/storefront";
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string; id: string } }) {
  const store = await getStore(params.slug);
  const p = await db.product.findFirst({ where: { id: params.id, storeId: store.id, isActive: true }, select: { name: true, description: true, images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } } } });
  if (!p) return {};
  const description = p.description.slice(0, 160) || undefined;
  return { title: `${p.name} | ${store.title}`, description, alternates: { canonical: `/store/${store.username}/p/${params.id}` }, openGraph: { title: p.name, description, locale: "fa_IR", type: "website", images: p.images[0] ? [p.images[0].url] : undefined } };
}

export default async function Page({ params }: { params: { slug: string; id: string } }) {
  const store = await getStore(params.slug);
  const p = await db.product.findFirst({ where: { id: params.id, storeId: store.id, isActive: true }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: true, category: true } });
  if (!p) notFound();
  const base = unitPrice(p);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-2xl" aria-label="تصاویر محصول">
        {p.images.length ? p.images.map((i) => <img key={i.id} src={i.url} alt={p.name} className="aspect-square w-full shrink-0 snap-center rounded-2xl bg-cream-200 object-cover" />) : <div className="aspect-square w-full rounded-2xl bg-cream-200" />}
      </div>
      <div className="space-y-4">
        {p.category && <p className="text-sm text-cocoa-700">{p.category.name}</p>}
        <h1 className="text-2xl font-extrabold">{p.name}</h1>
        <p><Price price={p.priceToman} sale={p.salePriceToman} /></p>
        <AddToCart slug={store.username} productId={p.id} unit={base} stock={p.stock}
          variants={p.variants.map((v) => ({ id: v.id, label: variantLabel(v), extra: v.extraPriceToman, stock: Math.min(v.stock, p.stock) }))} />
        {p.description && <div className="border-t border-cocoa-700/10 pt-4"><h2 className="mb-2 font-bold">توضیحات</h2><p className="whitespace-pre-line text-sm leading-7 text-cocoa-700">{p.description}</p></div>}
      </div>
    </div>
  );
}
