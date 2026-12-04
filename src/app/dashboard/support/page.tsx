import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import NewTicketForm from "@/components/seller/NewTicketForm";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "پشتیبانی | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
const TICKET_STATUS = { OPEN: "باز", IN_PROGRESS: "در حال بررسی", CLOSED: "بسته" } as const;

export default async function Page() {
  const user = await requireUser(["SELLER"]);
  const tickets = await db.supportTicket.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, take: 50 });
  return (
    <AppShell title="پشتیبانی" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card><h2 className="mb-3 font-bold">تیکت جدید</h2><NewTicketForm /></Card>
        <DataTable headers={["موضوع", "وضعیت", "آخرین بروزرسانی", ""]} empty="هنوز تیکتی ثبت نکرده‌اید."
          rows={tickets.map((t) => [t.subject, <Badge key="s">{TICKET_STATUS[t.status]}</Badge>, formatJalali(t.updatedAt), <Link key="l" href={`/dashboard/support/${t.id}`} className="font-bold underline">مشاهده</Link>])} />
      </div>
    </AppShell>
  );
}
