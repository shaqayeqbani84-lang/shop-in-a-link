import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import BarChart from "@/components/BarChart";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import CopyLink from "@/components/seller/CopyLink";
import StoreForm from "@/components/seller/StoreForm";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { SALES_STATUSES, bucketByDay, dayKey } from "@/lib/analytics";
import { db } from "@/lib/db";
import { formatJalali, formatJalaliDay, formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/order-status";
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
  const now = new Date();
  const [products, rows, newCount, waiting, latest] = await Promise.all([
    db.product.count({ where: { storeId: store.id } }),
    db.order.findMany({ where: { storeId: store.id, createdAt: { gte: new Date(now.getTime() - 30 * 864e5) }, status: { in: [...SALES_STATUSES] } }, select: { createdAt: true, totalToman: true } }),
    db.order.count({ where: { storeId: store.id, createdAt: { gte: new Date(now.getTime() - 864e5) } } }),
    db.order.count({ where: { storeId: store.id, status: { in: ["AWAITING_PAYMENT", "AWAITING_PAYMENT_REVIEW", "REVIEWING"] } } }),
    db.order.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, take: 5, include: { address: true } }),
  ]);
  const days = bucketByDay(rows, 30);
  const today = days.find((d) => d.date === dayKey(now));
  const cards: [string, string][] = [
    ["سفارش جدید (۲۴ ساعت)", toFaDigits(newCount)], ["سفارش در انتظار اقدام", toFaDigits(waiting)], ["محصولات", toFaDigits(products)],
    ["فروش امروز", formatToman(today?.total ?? 0)], ["فروش ۳۰ روز اخیر", formatToman(rows.reduce((s, r) => s + r.totalToman, 0))],
  ];
  const path = `/store/${store.username}`;
  return (
    <AppShell title={store.title} actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-sm text-cocoa-700">لینک فروشگاه شما</p><Link dir="ltr" href={path} className="font-bold underline">{path}</Link></div>
          <div className="flex flex-wrap gap-2"><ButtonLink href={path} variant="ghost">مشاهده فروشگاه</ButtonLink><CopyLink path={path} /><ButtonLink href="/dashboard/products/new">افزودن محصول</ButtonLink></div>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([t, v]) => <Card key={t}><p className="text-sm text-cocoa-700">{t}</p><p className="text-xl font-extrabold">{v}</p></Card>)}</div>
        <BarChart title="فروش روزانه (تومان)" unit="تومان" data={days.map((d) => ({ label: formatJalaliDay(d.date), value: d.total }))} />
        <div><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">آخرین سفارش‌ها</h2><Link href="/dashboard/orders" className="text-sm font-bold underline">همه سفارش‌ها</Link></div>
          <DataTable headers={["کد", "مشتری", "مبلغ", "وضعیت", "تاریخ", ""]} empty="هنوز سفارشی ثبت نشده است."
            rows={latest.map((o) => [<span key="c" dir="ltr" className="font-bold">{o.code}</span>, o.address.fullName, formatToman(o.totalToman), <Badge key="b">{STATUS_LABEL[o.status]}</Badge>, formatJalali(o.createdAt), <Link key="l" href={`/dashboard/orders/${o.id}`} className="font-bold underline">جزئیات</Link>])} /></div>
      </div>
    </AppShell>
  );
}
