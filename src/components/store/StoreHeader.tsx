import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { cartCount } from "@/lib/cart";
import { toFaDigits } from "@/lib/format";

export default async function StoreHeader({ store }: { store: { id: string; username: string; title: string; logoUrl: string | null } }) {
  const count = await cartCount(store.id, store.username);
  const base = `/store/${store.username}`;
  return (
    <header className="sticky top-0 z-30 border-b border-cocoa-700/10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href={base} className="flex items-center gap-3 text-lg font-extrabold">
          {store.logoUrl && <img src={store.logoUrl} alt="" className="size-9 rounded-full object-cover" />}{store.title}
        </Link>
        <nav aria-label="منوی فروشگاه" className="flex items-center gap-4 text-sm font-medium">
          <Link href={`${base}/products`}>محصولات</Link>
          <Link href="/track">پیگیری سفارش</Link>
          <Link href={`${base}/cart`} aria-label={`سبد خرید، ${toFaDigits(count)} آیتم`} className="relative grid size-11 place-items-center rounded-full border border-cocoa-700/20 bg-white">
            <ShoppingCart className="size-5" aria-hidden />
            {count > 0 && <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-cocoa-800 px-1 text-xs text-white">{toFaDigits(count)}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}
