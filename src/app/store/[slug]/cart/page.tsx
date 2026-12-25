import { ButtonLink, EmptyState } from "@/components/ui";
import CartControls from "@/components/store/CartControls";
import CartVariantSelect from "@/components/store/CartVariantSelect";
import { findCart } from "@/lib/cart";
import { formatToman, toFaDigits } from "@/lib/format";
import { availableStock, unitPrice, variantLabel } from "@/lib/pricing";
import { getStore } from "@/lib/storefront";
export const dynamic = "force-dynamic";
export const metadata = { title: "سبد خرید" };

export default async function Page({ params }: { params: { slug: string } }) {
  const store = await getStore(params.slug);
  const cart = await findCart(store.id, store.username);
  const base = `/store/${store.username}`;
  if (!cart || cart.items.length === 0) return <EmptyState title="سبد خرید شما خالی است" action={<ButtonLink href={`${base}/products`}>مشاهده محصولات</ButtonLink>} />;
  let subtotal = 0; let blocked = false;
  const rows = cart.items.map((it) => {
    const avail = it.product.isActive ? availableStock(it.product, it.variant) : 0;
    const unit = unitPrice(it.product, it.variant);
    const bad = avail < it.quantity; if (bad) blocked = true; else subtotal += unit * it.quantity;
    return { it, unit, avail, bad };
  });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">سبد خرید</h1>
      <ul className="space-y-3">
        {rows.map(({ it, unit, avail, bad }) => (
          <li key={it.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-soft">
            {it.product.images[0] ? <img src={it.product.images[0].url} alt="" className="size-20 rounded-xl object-cover" /> : <span className="size-20 rounded-xl bg-cream-200" />}
            <div className="min-w-0 flex-1"><p className="font-bold">{it.product.name}</p>{it.variant && (it.product.variants.length > 1 ? <CartVariantSelect slug={store.username} itemId={it.id} variantId={it.variant.id} options={it.product.variants.map((v) => ({ id: v.id, label: variantLabel(v), stock: Math.min(v.stock, it.product.stock) }))} /> : <p className="text-xs text-cocoa-700">{variantLabel(it.variant)}</p>)}
              <p className="text-sm">{formatToman(unit)}</p>{bad && <p role="alert" className="text-xs text-red-700">{avail === 0 ? "این محصول ناموجود است؛ از سبد حذف کنید." : `فقط ${toFaDigits(avail)} عدد موجود است.`}</p>}</div>
            <CartControls slug={store.username} itemId={it.id} quantity={it.quantity} max={avail} />
          </li>))}
      </ul>
      <div className="space-y-2 rounded-2xl bg-white p-5 shadow-soft text-sm">
        <p className="flex justify-between"><span>جمع محصولات</span><span>{formatToman(subtotal)}</span></p>
        <p className="text-xs text-cocoa-700">هزینه ارسال در مرحله بعد، با انتخاب روش ارسال، اضافه می‌شود.</p>
        {blocked ? <p className="text-xs text-red-700">برای ادامه، آیتم‌های ناموجود یا بیش از موجودی را اصلاح کنید.</p> : <div className="pt-2"><ButtonLink href={`${base}/checkout`}>تسویه حساب</ButtonLink></div>}
      </div>
    </div>
  );
}
