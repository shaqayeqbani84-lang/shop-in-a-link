import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import PlanRequestButton from "@/components/seller/PlanRequestButton";
import { Alert, Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali, formatToman, toFaDigits } from "@/lib/format";
import { requireSeller } from "@/lib/seller";
import { getEntitlements } from "@/lib/subscription";
export const metadata = { title: "اشتراک | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const { user, store } = await requireSeller();
  const [ent, plans, used] = await Promise.all([getEntitlements(user.id), db.plan.findMany({ where: { isActive: true }, orderBy: { priceToman: "asc" } }), db.product.count({ where: { storeId: store.id } })]);
  return (
    <AppShell title="اشتراک و تعرفه" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card className="space-y-1 text-sm">
          <p>پلن فعلی: <b>{ent.plan?.name ?? "—"}</b> {ent.hasActiveSubscription ? <Badge>فعال</Badge> : <Badge>رایگان (اشتراک فعال ندارید)</Badge>}</p>
          {ent.endsAt && <p>پایان اشتراک: {formatJalali(ent.endsAt)}</p>}
          <p>محصولات: {toFaDigits(used)} از {toFaDigits(ent.maxProducts)}</p>
          <p>پرداخت آنلاین: {ent.allowOnline ? "دارد" : "ندارد"} — گزارش پیشرفته: {ent.advancedReports ? "دارد" : "ندارد"}</p>
        </Card>
        <Alert>تغییر یا تمدید پلن فعلاً با درخواست به پشتیبانی انجام می‌شود (پرداخت آنلاین اشتراک هنوز فعال نیست).</Alert>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.id} className="space-y-3"><h2 className="font-extrabold">پلن {p.name}</h2>
              <p className="text-lg font-extrabold">{p.priceToman === 0 ? "رایگان" : `${formatToman(p.priceToman)} / ماه`}</p>
              <ul className="space-y-1 text-sm"><li>تا {toFaDigits(p.maxProducts)} محصول</li><li>{p.allowOnline ? "پرداخت آنلاین" : "بدون پرداخت آنلاین"}</li><li>{p.advancedReports ? "گزارش پیشرفته" : "گزارش پایه"}</li>{(p.features as string[]).map((f) => <li key={f}>{f}</li>)}</ul>
              {ent.plan?.id === p.id ? <Badge>پلن فعلی</Badge> : <PlanRequestButton planSlug={p.slug} />}
            </Card>))}
        </div>
      </div>
    </AppShell>
  );
}
