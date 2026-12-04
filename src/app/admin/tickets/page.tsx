import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import { Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "تیکت‌ها | مدیریت" };
export const dynamic = "force-dynamic";
const ST = { OPEN: "باز", IN_PROGRESS: "در حال بررسی", CLOSED: "بسته" } as const;
const CAT: Record<string, string> = { GENERAL: "عمومی", PLAN: "پلن", PAYMENT: "پرداخت", TECH: "فنی" };
export default async function Page({ searchParams }: { searchParams: { status?: string } }) {
  await requireUser(["ADMIN"]);
  const status = (["OPEN", "IN_PROGRESS", "CLOSED"] as const).find((s) => s === searchParams.status);
  const tickets = await db.supportTicket.findMany({ where: status ? { status } : {}, orderBy: { updatedAt: "desc" }, take: 100, include: { user: { select: { phone: true } } } });
  const chip = (a: boolean) => `rounded-full px-4 py-2 text-xs ${a ? "bg-cocoa-800 text-white" : "bg-white shadow-soft"}`;
  return (
    <AppShell variant="admin" title="تیکت‌های پشتیبانی" actions={<LogoutButton />}>
      <nav aria-label="فیلتر" className="mb-4 flex gap-2"><Link href="/admin/tickets" className={chip(!status)}>همه</Link>{(["OPEN", "IN_PROGRESS", "CLOSED"] as const).map((s) => <Link key={s} href={`/admin/tickets?status=${s}`} className={chip(s === status)}>{ST[s]}</Link>)}</nav>
      <DataTable headers={["موضوع", "دسته", "فروشنده", "وضعیت", "بروزرسانی", ""]}
        rows={tickets.map((t) => [t.subject, CAT[t.category] ?? t.category, <span key="p" dir="ltr">{t.user.phone}</span>, <Badge key="b">{ST[t.status]}</Badge>, formatJalali(t.updatedAt), <Link key="l" href={`/admin/tickets/${t.id}`} className="font-bold underline">مشاهده</Link>])} />
    </AppShell>
  );
}
