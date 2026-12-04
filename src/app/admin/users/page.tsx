import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import ActionButton from "@/components/admin/ActionButton";
import DataTable from "@/components/admin/DataTable";
import { Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { toEnDigits } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "کاربران | مدیریت" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  await requireUser(["ADMIN"]);
  const q = toEnDigits((searchParams.q ?? "").trim()).slice(0, 20);
  const users = await db.user.findMany({ where: q ? { phone: { contains: q } } : {}, orderBy: { createdAt: "desc" }, take: 100, include: { store: { select: { title: true } } } });
  return (
    <AppShell variant="admin" title="مدیریت کاربران" actions={<LogoutButton />}>
      <form className="mb-4 flex gap-2" role="search"><input name="q" defaultValue={q} dir="ltr" placeholder="جست‌وجوی شماره موبایل" aria-label="جست‌وجو" className="flex-1 rounded-xl border border-cocoa-700/25 bg-white px-4 py-2 text-sm" /><button className="btn btn-primary !py-2">جست‌وجو</button></form>
      <DataTable headers={["موبایل", "نام", "نقش", "فروشگاه", "وضعیت", "عضویت", ""]}
        rows={users.map((u) => [<span key="p" dir="ltr">{u.phone}</span>, u.name || "—", u.role === "ADMIN" ? "مدیر" : "فروشنده", u.store?.title ?? "—", <Badge key="s">{u.isActive ? "فعال" : "غیرفعال"}</Badge>, formatJalali(u.createdAt),
          u.role === "ADMIN" ? "—" : <ActionButton key="a" label={u.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"} endpoint="/api/admin/toggle" body={{ entity: "user", id: u.id, isActive: !u.isActive }} confirmText={u.isActive ? "این کاربر غیرفعال و از همه دستگاه‌ها خارج شود؟" : undefined} />])} />
      <p className="mt-2 text-xs text-cocoa-700">حداکثر ۱۰۰ مورد جدید نمایش داده می‌شود؛ برای یافتن بقیه جست‌وجو کنید.</p>
    </AppShell>
  );
}
