import Pager from "@/components/Pager";
import { pageArgs, parsePage } from "@/lib/paging";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import { db } from "@/lib/db";
import { formatJalaliTime } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "لاگ رویدادها | مدیریت" };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: { action?: string; page?: string } }) {
  await requireUser(["ADMIN"]);
  const action = (searchParams.action ?? "").replace(/[^A-Z_]/g, "").slice(0, 40);
  const page = parsePage(searchParams.page);
  const [logs, actions, total] = await Promise.all([
    db.auditLog.findMany({ where: action ? { action } : {}, orderBy: { createdAt: "desc" }, ...pageArgs(page, 50) }),
    db.auditLog.groupBy({ by: ["action"], _count: { _all: true }, orderBy: { _count: { action: "desc" } }, take: 12 }),
    db.auditLog.count({ where: action ? { action } : {} }),
  ]);
  const chip = (a: boolean) => `rounded-full px-3 py-1 text-xs ${a ? "bg-cocoa-800 text-white" : "bg-white shadow-soft"}`;
  return (
    <AppShell variant="admin" title="لاگ رویدادها" actions={<LogoutButton />}>
      <nav aria-label="فیلتر" className="mb-4 flex flex-wrap gap-2" dir="ltr"><Link href="/admin/audit" className={chip(!action)}>ALL</Link>{actions.map((a) => <Link key={a.action} href={`/admin/audit?action=${a.action}`} className={chip(a.action === action)}>{a.action}</Link>)}</nav>
      <DataTable headers={["زمان", "رویداد", "کاربر", "IP", "جزئیات"]}
        rows={logs.map((l) => [formatJalaliTime(l.createdAt), <span key="a" dir="ltr" className="font-bold">{l.action}</span>, <span key="u" dir="ltr" className="text-xs">{l.userId?.slice(0, 8) ?? "—"}</span>, <span key="i" dir="ltr" className="text-xs">{l.ip ?? "—"}</span>, <span key="m" dir="ltr" className="break-all text-xs">{l.meta ? JSON.stringify(l.meta).slice(0, 120) : ""}</span>])} />
      <Pager basePath="/admin/audit" params={searchParams} total={total} page={page} size={50} />
      <p className="mt-2 text-xs text-cocoa-700">شماره‌های موبایل در لاگ پوشانده می‌شوند؛ کد OTP و توکن‌ها هرگز ثبت نمی‌شوند.</p>
    </AppShell>
  );
}
