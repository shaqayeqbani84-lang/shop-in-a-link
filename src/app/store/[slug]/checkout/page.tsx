import { redirect } from "next/navigation";
import CheckoutForm from "@/components/store/CheckoutForm";
import { Alert } from "@/components/ui";
import { findCart } from "@/lib/cart";
import { getEnv } from "@/lib/env";
import { getEntitlements } from "@/lib/subscription";
import { availableMethods } from "@/lib/payment/methods";
import { formatToman } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { getStore } from "@/lib/storefront";
export const dynamic = "force-dynamic";
export const metadata = { title: "تسویه حساب" };

export default async function Page({ params }: { params: { slug: string } }) {
  const store = await getStore(params.slug);
  const cart = await findCart(store.id, store.username);
  if (!cart || cart.items.length === 0) redirect(`/store/${store.username}/cart`);
  const methods = availableMethods(store, getEnv(), (await getEntitlements(store.ownerId)).allowOnline);
  if (!methods.card && !methods.online) return <Alert kind="error">این فروشگاه فعلاً امکان ثبت سفارش ندارد. بعداً دوباره سر بزنید.</Alert>;
  const subtotal = cart.items.reduce((s, it) => s + unitPrice(it.product, it.variant) * it.quantity, 0);
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div><h1 className="mb-4 text-2xl font-extrabold">تسویه حساب</h1><CheckoutForm slug={store.username} methods={methods} /></div>
      <aside className="h-fit space-y-2 rounded-2xl bg-white p-5 text-sm shadow-soft">
        <h2 className="font-bold">خلاصه سفارش</h2>
        <p className="flex justify-between"><span>جمع محصولات</span><span>{formatToman(subtotal)}</span></p>
        <p className="flex justify-between"><span>هزینه ارسال</span><span>{store.shippingFeeToman ? formatToman(store.shippingFeeToman) : "رایگان"}</span></p>
        <p className="flex justify-between text-base font-extrabold"><span>جمع کل</span><span>{formatToman(subtotal + store.shippingFeeToman)}</span></p>
        <p className="text-xs text-cocoa-700">مبلغ نهایی هنگام ثبت سفارش از قیمت‌های فروشگاه محاسبه می‌شود.</p>
      </aside>
    </div>
  );
}
