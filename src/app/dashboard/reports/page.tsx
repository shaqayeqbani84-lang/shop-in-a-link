import Link from "next/link";
import AppShell from "@/components/AppShell";
import BarChart from "@/components/BarChart";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import { Alert, Card } from "@/components/ui";
import { SALES_STATUSES, bucketByDay, topProducts } from "@/lib/analytics";
import { db } from "@/lib/db";
import { formatJalaliDay, formatToman, toFaDigits } from "@/lib/format";
import { requireSeller } from "@/lib/seller";
import { getEntitlements } from "@/lib/subscription";
export const metadata = { title: "گزارش فروش | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { days?: string } }) {
  const { user, store } = await requireSeller();
  const ent = await getEntitlements(user.id);
  const wants = searchParams.days === "7" ? 7 : searchParams.days === "90" ? 90 : 30;
  const days = wants === 90 && !ent.advancedReports ? 30 : wants; // بازه ۹۰ روزه در پلن‌های دارای گزارش پیشرفته
  const since = new Date(Date.now() - days * 864e5);
  const status = { in: [...SALES_STATUSES] };
  const [orders, all, items] = await Promise.all([
    db.order.findMany({ where: { storeId: store.id, createdAt: { gte: since }, status }, select: { createdAt: true, totalToman: true } }),
    db.order.count({ where: { storeId: store.id, createdAt: { gte: since } } }),
    db.orderItem.findMany({ where: { order: { storeId: store.id, createdAt: { gte: since }, status } }, select: { productId: true, nameSnapshot: true, quantity: true, unitPriceToman: true }, take: 5000 }),
  ]);
  const series = bucketByDay(orders, days);
  const total = orders.reduce((s, o) => s + o.totalToman, 0);
  const chip = (a: boolean) => `rounded-full px-4 py-2 text-xs ${a ? "bg-cocoa-800 text-white" : "bg-white shadow-soft"}`;
  return (
    <AppShell title="گزارش فروش" actions={<LogoutButton />}>
      <div className="space-y-5">
        <nav aria-label="بازه گزارش" className="flex flex-wrap gap-2">{[7, 30, 90].map((d) => <Link key={d} href={`/dashboard/reports?days=${d}`} className={chip(d === days)}>{toFaDigits(d)} روز</Link>)}</nav>
        {wants === 90 && !ent.advancedReports && <Alert>گزارش ۹۰ روزه در پلن‌های دارای گزارش پیشرفته فعال است؛ بازه ۳۰ روز نمایش داده شد.</Alert>}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><p className="text-sm text-cocoa-700">میزان فروش</p><p className="text-xl font-extrabold">{formatToman(total)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">سفارش‌های پرداخت‌شده</p><p className="text-xl font-extrabold">{toFaDigits(orders.length)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">کل سفارش‌های ثبت‌شده</p><p className="text-xl font-extrabold">{toFaDigits(all)}</p></Card>
        </div>
        <BarChart title={`روند فروش (${toFaDigits(days)} روز، تومان)`} unit="تومان" data={series.map((d) => ({ label: formatJalaliDay(d.date), value: d.total }))} />
        <div><h2 className="mb-3 font-bold">محصولات پرفروش</h2><DataTable headers={["محصول", "تعداد فروش", "مبلغ"]} rows={topProducts(items).map((p) => [p.name, toFaDigits(p.quantity), formatToman(p.total)])} empty="در این بازه فروشی ثبت نشده است." /></div>
        <p className="text-xs text-cocoa-700">«فروش» یعنی سفارش با پرداخت تأییدشده و لغونشده. روزها به وقت تهران است.</p>
      </div>
    </AppShell>
  );
}
