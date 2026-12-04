import Link from "next/link";
import AppShell from "@/components/AppShell";
import BarChart from "@/components/BarChart";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import { SALES_STATUSES, bucketByDay } from "@/lib/analytics";
import { db } from "@/lib/db";
import { formatJalaliDay, formatToman, toFaDigits } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "گزارش‌ها | مدیریت" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { days?: string } }) {
  await requireUser(["ADMIN"]);
  const days = searchParams.days === "90" ? 90 : searchParams.days === "7" ? 7 : 30;
  const since = new Date(Date.now() - days * 864e5);
  const where = { createdAt: { gte: since }, status: { in: [...SALES_STATUSES] } };
  const [rows, top, planDist] = await Promise.all([
    db.order.findMany({ where, select: { createdAt: true, totalToman: true } }),
    db.order.groupBy({ by: ["storeId"], where, _sum: { totalToman: true }, _count: { _all: true }, orderBy: { _sum: { totalToman: "desc" } }, take: 10 }),
    db.subscription.groupBy({ by: ["planId"], where: { status: "ACTIVE", endsAt: { gt: new Date() } }, _count: { _all: true } }),
  ]);
  const [stores, plans] = await Promise.all([db.store.findMany({ where: { id: { in: top.map((t) => t.storeId) } }, select: { id: true, title: true } }), db.plan.findMany({ select: { id: true, name: true } })]);
  const title = (id: string) => stores.find((s) => s.id === id)?.title ?? "—";
  const chip = (a: boolean) => `rounded-full px-4 py-2 text-xs ${a ? "bg-cocoa-800 text-white" : "bg-white shadow-soft"}`;
  return (
    <AppShell variant="admin" title="گزارش‌های پلتفرم" actions={<LogoutButton />}>
      <div className="space-y-5">
        <nav aria-label="بازه" className="flex gap-2">{[7, 30, 90].map((d) => <Link key={d} href={`/admin/reports?days=${d}`} className={chip(d === days)}>{toFaDigits(d)} روز</Link>)}</nav>
        <BarChart title={`فروش روزانه (${toFaDigits(days)} روز، تومان)`} unit="تومان" data={bucketByDay(rows, days).map((d) => ({ label: formatJalaliDay(d.date), value: d.total }))} />
        <div><h2 className="mb-3 font-bold">فروشگاه‌های برتر</h2><DataTable headers={["فروشگاه", "سفارش", "فروش"]} rows={top.map((t) => [title(t.storeId), toFaDigits(t._count._all), formatToman(t._sum.totalToman ?? 0)])} empty="در این بازه فروشی ثبت نشده است." /></div>
        <div><h2 className="mb-3 font-bold">اشتراک‌های فعال به تفکیک پلن</h2><DataTable headers={["پلن", "تعداد"]} rows={planDist.map((p) => [plans.find((x) => x.id === p.planId)?.name ?? "—", toFaDigits(p._count._all)])} /></div>
        <p className="text-xs text-cocoa-700">فروش = سفارش با پرداخت تأییدشده و لغونشده. روزها به وقت تهران.</p>
      </div>
    </AppShell>
  );
}
