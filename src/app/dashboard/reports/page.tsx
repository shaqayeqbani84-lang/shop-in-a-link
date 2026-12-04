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

export default async function Page() {
  const { user, store } = await requireSeller();
  const ent = await getEntitlements(user.id);
  const since = new Date(Date.now() - 30 * 864e5);
  const status = { in: [...SALES_STATUSES] };
  const [orders, all, items] = await Promise.all([
    db.order.findMany({ where: { storeId: store.id, createdAt: { gte: since }, status }, select: { createdAt: true, totalToman: true } }),
    db.order.count({ where: { storeId: store.id, createdAt: { gte: since } } }),
    ent.advancedReports ? db.orderItem.findMany({ where: { order: { storeId: store.id, createdAt: { gte: since }, status } }, select: { productId: true, nameSnapshot: true, quantity: true, unitPriceToman: true }, take: 5000 }) : Promise.resolve([]),
  ]);
  const days = bucketByDay(orders, 30);
  const total = orders.reduce((s, o) => s + o.totalToman, 0);
  return (
    <AppShell title="گزارش فروش" actions={<LogoutButton />}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><p className="text-sm text-cocoa-700">فروش ۳۰ روز اخیر</p><p className="text-xl font-extrabold">{formatToman(total)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">سفارش‌های پرداخت‌شده</p><p className="text-xl font-extrabold">{toFaDigits(orders.length)}</p></Card>
          <Card><p className="text-sm text-cocoa-700">کل سفارش‌های ثبت‌شده</p><p className="text-xl font-extrabold">{toFaDigits(all)}</p></Card>
        </div>
        <BarChart title="فروش روزانه (تومان)" unit="تومان" data={days.map((d) => ({ label: formatJalaliDay(d.date), value: d.total }))} />
        <p className="text-xs text-cocoa-700">«فروش» یعنی سفارش‌هایی که پرداختشان تأیید شده و لغو نشده‌اند. روزها به وقت تهران است.</p>
        {ent.advancedReports
          ? <div><h2 className="mb-3 font-bold">پرفروش‌ترین محصولات</h2><DataTable headers={["محصول", "تعداد", "مبلغ"]} rows={topProducts(items).map((p) => [p.name, toFaDigits(p.quantity), formatToman(p.total)])} empty="هنوز فروشی ثبت نشده است." /></div>
          : <Alert>گزارش پرفروش‌ترین محصولات در پلن‌های بالاتر فعال است.</Alert>}
      </div>
    </AppShell>
  );
}
