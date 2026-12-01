import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import StoreForm from "@/components/seller/StoreForm";
import { ButtonLink, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { toFaDigits } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "داشبورد | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin");
  const store = await db.store.findUnique({ where: { ownerId: user.id } });
  if (!store) {
    return (
      <AppShell title="ساخت فروشگاه" actions={<LogoutButton />}>
        <Card className="mx-auto max-w-lg"><h2 className="mb-4 text-lg font-extrabold">فروشگاه خود را بسازید</h2><StoreForm /></Card>
      </AppShell>
    );
  }
  const [products, categories, orders, pending] = await Promise.all([db.product.count({ where: { storeId: store.id } }), db.category.count({ where: { storeId: store.id } }), db.order.count({ where: { storeId: store.id } }), db.order.count({ where: { storeId: store.id, status: { in: ["NEW", "AWAITING_PAYMENT", "AWAITING_PAYMENT_REVIEW", "REVIEWING"] } } })]);
  return (
    <AppShell title={store.title} actions={<LogoutButton />}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card><p className="text-sm text-cocoa-700">محصولات</p><p className="text-3xl font-extrabold">{toFaDigits(products)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">دسته‌بندی‌ها</p><p className="text-3xl font-extrabold">{toFaDigits(categories)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">کل سفارش‌ها</p><p className="text-3xl font-extrabold">{toFaDigits(orders)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">سفارش‌های در انتظار</p><p className="text-3xl font-extrabold">{toFaDigits(pending)}</p></Card>
        </div>
        <Card>
          <p className="text-sm text-cocoa-700">آدرس فروشگاه شما </p>
          <Link dir="ltr" href={`/store/${store.username}`} className="font-bold underline">/store/{store.username}</Link>
        </Card>
        <ButtonLink href="/dashboard/products/new">افزودن محصول</ButtonLink>
      </div>
    </AppShell>
  );
}
