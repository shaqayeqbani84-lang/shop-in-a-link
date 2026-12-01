import Link from "next/link";
import Price from "./Price";
export default function ProductCard({ slug, p }: { slug: string; p: { id: string; name: string; priceToman: number; salePriceToman: number | null; stock: number; images: { url: string }[] } }) {
  return (
    <Link href={`/store/${slug}/p/${p.id}`} className="block overflow-hidden rounded-2xl bg-white shadow-soft">
      <div className="relative aspect-square bg-cream-200">
        {p.images[0] && <img src={p.images[0].url} alt={p.name} loading="lazy" className="size-full object-cover" />}
        {p.stock <= 0 && <span className="absolute start-2 top-2 rounded-full bg-cocoa-800 px-3 py-1 text-xs text-white">ناموجود</span>}
      </div>
      <div className="space-y-1 p-3"><h3 className="line-clamp-2 text-sm font-bold">{p.name}</h3><p className="text-sm"><Price price={p.priceToman} sale={p.salePriceToman} /></p></div>
    </Link>
  );
}
