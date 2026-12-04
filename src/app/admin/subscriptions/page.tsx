import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import ActionButton from "@/components/admin/ActionButton";
import AssignSubscriptionForm from "@/components/admin/AssignSubscriptionForm";
import DataTable from "@/components/admin/DataTable";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "اشتراک‌ها | مدیریت" };
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireUser(["ADMIN"]);
  const [subs, plans] = await Promise.all([
    db.subscription.findMany({ orderBy: { startsAt: "desc" }, take: 100, include: { plan: true, user: { select: { phone: true, store: { select: { title: true } } } } } }),
    db.plan.findMany({ orderBy: { priceToman: "asc" }, select: { slug: true, name: true } }),
  ]);
  const now = new Date();
  return (
    <AppShell variant="admin" title="مدیریت اشتراک‌ها" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card><h2 className="mb-3 font-bold">ثبت / تمدید اشتراک</h2><AssignSubscriptionForm plans={plans} /></Card>
        <DataTable headers={["فروشنده", "پلن", "وضعیت", "شروع", "پایان", ""]}
          rows={subs.map((s) => { const eff = s.status === "ACTIVE" && s.endsAt < now ? "منقضی" : s.status === "ACTIVE" ? "فعال" : s.status === "EXPIRED" ? "منقضی" : "لغوشده";
            return [<span key="u">{s.user.store?.title ?? "—"} <span dir="ltr" className="text-xs text-cocoa-700">{s.user.phone}</span></span>, s.plan.name, <Badge key="b">{eff}</Badge>, formatJalali(s.startsAt), formatJalali(s.endsAt),
              eff === "فعال" ? <ActionButton key="a" label="لغو" endpoint={`/api/admin/subscriptions/${s.id}`} method="PATCH" confirmText="این اشتراک لغو شود؟ فروشنده به محدودیت‌های پلن رایگان برمی‌گردد." /> : "—"]; })} />
      </div>
    </AppShell>
  );
}
