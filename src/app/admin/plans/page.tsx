import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import PlanForm from "@/components/admin/PlanForm";
import { Alert, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
export const metadata = { title: "تعرفه‌ها | مدیریت" };
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireUser(["ADMIN"]);
  const plans = await db.plan.findMany({ orderBy: { priceToman: "asc" } });
  return (
    <AppShell variant="admin" title="مدیریت تعرفه‌ها" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Alert>قیمت‌ها نمونه‌اند و کاملاً قابل تغییرند. تغییر سقف محصول برای فروشندگان فعلی هم اعمال می‌شود (محصولات موجود حذف نمی‌شوند، فقط افزودن جدید محدود می‌شود).</Alert>
        {plans.map((p) => <Card key={p.id}><h2 className="mb-3 font-extrabold" dir="ltr">{p.slug}</h2><PlanForm initial={{ id: p.id, name: p.name, priceToman: p.priceToman, maxProducts: p.maxProducts, durationDays: p.durationDays, allowOnline: p.allowOnline, advancedReports: p.advancedReports, isActive: p.isActive, features: p.features as string[] }} /></Card>)}
        <Card><h2 className="mb-3 font-extrabold">پلن جدید</h2><PlanForm /></Card>
      </div>
    </AppShell>
  );
}
