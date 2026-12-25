import { redirect } from "next/navigation";
import CheckoutForm from "@/components/store/CheckoutForm";
import { Alert } from "@/components/ui";
import { findCart } from "@/lib/cart";
import { getEnv } from "@/lib/env";
import { availableMethods } from "@/lib/payment/methods";
import { unitPrice } from "@/lib/pricing";
import { getShippingMethods } from "@/lib/shipping";
import { getStore } from "@/lib/storefront";
import { getEntitlements } from "@/lib/subscription";
export const dynamic = "force-dynamic";
export const metadata = { title: "تسویه حساب" };

export default async function Page({ params }: { params: { slug: string } }) {
  const store = await getStore(params.slug);
  const cart = await findCart(store.id, store.username);
  if (!cart || cart.items.length === 0) redirect(`/store/${store.username}/cart`);
  const methods = availableMethods(store, getEnv(), (await getEntitlements(store.ownerId)).allowOnline);
  if (!methods.card && !methods.online) return <Alert kind="error">این فروشگاه فعلاً امکان ثبت سفارش ندارد. بعداً دوباره سر بزنید.</Alert>;
  const subtotal = cart.items.reduce((s, it) => s + unitPrice(it.product, it.variant) * it.quantity, 0);
  return (<div><h1 className="mb-4 text-2xl font-extrabold">تسویه حساب</h1><CheckoutForm slug={store.username} methods={methods} shipping={getShippingMethods(store)} subtotal={subtotal} /></div>);
}
