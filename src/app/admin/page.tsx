import AppShell from "@/components/AppShell";
import BarChart from "@/components/BarChart";
import LogoutButton from "@/components/LogoutButton";
import { Card } from "@/components/ui";
import { SALES_STATUSES, bucketByDay } from "@/lib/analytics";
import { db } from "@/lib/db";
import { formatJalaliDay, formatToman, toFaDigits } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "مدیریت | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireUser(["ADMIN"]);
  const since = new Date(Date.now() - 30 * 864e5);
  const [users, stores, products, orders, openTickets, rows] = await Promise.all([
    db.user.count(), db.store.count(), db.product.count(), db.order.count(), db.supportTicket.count({ where: { status: { not: "CLOSED" } } }),
    db.order.findMany({ where: { createdAt: { gte: since }, status: { in: [...SALES_STATUSES] } }, select: { createdAt: true, totalToman: true } }),
  ]);
  const days = bucketByDay(rows, 30);
  const cards: [string, string][] = [["کاربران", toFaDigits(users)], ["فروشگاه‌ها", toFaDigits(stores)], ["محصولات", toFaDigits(products)], ["سفارش‌ها", toFaDigits(orders)], ["تیکت‌های باز", toFaDigits(openTickets)], ["فروش ۳۰ روز", formatToman(rows.reduce((s, r) => s + r.totalToman, 0))]];
  return (
    <AppShell variant="admin" title="داشبورد مدیریت" actions={<LogoutButton />}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">{cards.map(([t, v]) => <Card key={t}><p className="text-sm text-cocoa-700">{t}</p><p className="text-xl font-extrabold">{v}</p></Card>)}</div>
        <BarChart title="فروش روزانه کل پلتفرم (تومان)" unit="تومان" data={days.map((d) => ({ label: formatJalaliDay(d.date), value: d.total }))} />
      </div>
    </AppShell>
  );
}
