import AppShell from "@/components/AppShell";
import BarChart from "@/components/BarChart";
import LogoutButton from "@/components/LogoutButton";
import { Badge, Card } from "@/components/ui";
import { SALES_STATUSES, bucketByDay } from "@/lib/analytics";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { formatJalaliDay, formatToman, toFaDigits } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "مدیریت | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireUser(["ADMIN"]);
  const env = getEnv();
  const since = new Date(Date.now() - 30 * 864e5);
  const [sellers, stores, activeStores, products, orders, openTickets, rows, dbOk] = await Promise.all([
    db.user.count({ where: { role: "SELLER" } }), db.store.count(), db.store.count({ where: { isActive: true } }), db.product.count(), db.order.count(), db.supportTicket.count({ where: { status: { not: "CLOSED" } } }),
    db.order.findMany({ where: { createdAt: { gte: since }, status: { in: [...SALES_STATUSES] } }, select: { createdAt: true, totalToman: true } }),
    db.$queryRaw`SELECT 1`.then(() => true).catch(() => false),
  ]);
  const days = bucketByDay(rows, 30);
  const cards: [string, string][] = [["فروشندگان", toFaDigits(sellers)], ["فروشگاه‌های فعال", `${toFaDigits(activeStores)} از ${toFaDigits(stores)}`], ["محصولات", toFaDigits(products)], ["سفارش‌ها", toFaDigits(orders)], ["تیکت‌های باز", toFaDigits(openTickets)], ["فروش ۳۰ روز", formatToman(rows.reduce((s, r) => s + r.totalToman, 0))]];
  const live = env.PAYMENT_MODE === "live";
  const status: [string, boolean, string][] = [
    ["دیتابیس", dbOk, dbOk ? "متصل" : "قطع"],
    ["پرداخت آنلاین", live || env.NODE_ENV !== "production", live ? "واقعی (live)" : env.NODE_ENV === "production" ? "غیرفعال" : "آزمایشی"],
    ["پیامک", false, `${env.SMS_PROVIDER} (آزمایشی؛ ارسال واقعی نیست)`],
    ["ذخیره تصاویر", env.STORAGE_PROVIDER === "blob" || env.NODE_ENV !== "production", env.STORAGE_PROVIDER],
    ["Cron روزانه", !!env.CRON_SECRET, env.CRON_SECRET ? "فعال" : "CRON_SECRET تنظیم نشده"],
  ];
  return (
    <AppShell variant="admin" title="داشبورد مدیریت" actions={<LogoutButton />}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">{cards.map(([t, v]) => <Card key={t}><p className="text-sm text-cocoa-700">{t}</p><p className="text-xl font-extrabold">{v}</p></Card>)}</div>
        <Card><h2 className="mb-3 font-bold">وضعیت سرویس</h2>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">{status.map(([t, good, d]) => <li key={t} className="flex items-center justify-between gap-3 rounded-xl bg-cream-100 px-4 py-2"><span>{t}</span><span className="flex items-center gap-2"><span className="text-xs text-cocoa-700">{d}</span><Badge>{good ? "سالم" : "نیازمند توجه"}</Badge></span></li>)}</ul></Card>
        <BarChart title="فروش روزانه کل پلتفرم (تومان)" unit="تومان" data={days.map((d) => ({ label: formatJalaliDay(d.date), value: d.total }))} />
      </div>
    </AppShell>
  );
}
