import PublicShell from "@/components/PublicShell";
import { ButtonLink, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatToman, toFaDigits } from "@/lib/format";
export const metadata = { title: "تعرفه‌ها | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const plans = await db.plan.findMany({ where: { isActive: true }, orderBy: { priceToman: "asc" } }).catch(() => []);
  return (
    <PublicShell title="تعرفه‌ها">
      <p className="mb-6 text-sm text-cocoa-700">قیمت‌ها و محدودیت‌ها ممکن است تغییر کنند. فعال‌سازی پلن فعلاً از طریق پشتیبانی انجام می‌شود.</p>
      {plans.length === 0 ? <p>اطلاعات تعرفه در دسترس نیست.</p> : (
        <div className="grid gap-4 md:grid-cols-3">{plans.map((p) => (
          <Card key={p.id} className="space-y-3"><h2 className="font-extrabold">پلن {p.name}</h2><p className="text-xl font-extrabold">{p.priceToman === 0 ? "رایگان" : `${formatToman(p.priceToman)} / ماه`}</p>
            <ul className="space-y-1 text-sm"><li>تا {toFaDigits(p.maxProducts)} محصول</li><li>{p.allowOnline ? "پرداخت آنلاین" : "کارت‌به‌کارت"}</li><li>{p.advancedReports ? "گزارش پیشرفته" : "گزارش پایه"}</li>{(p.features as string[]).map((f) => <li key={f}>{f}</li>)}</ul>
          </Card>))}</div>)}
      <div className="mt-8"><ButtonLink href="/register">شروع رایگان</ButtonLink></div>
    </PublicShell>
  );
}
