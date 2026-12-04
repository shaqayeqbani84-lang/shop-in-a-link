import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import Thread from "@/components/Thread";
import TicketReply from "@/components/TicketReply";
import ActionButton from "@/components/admin/ActionButton";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
export const dynamic = "force-dynamic";
const ST = { OPEN: "باز", IN_PROGRESS: "در حال بررسی", CLOSED: "بسته" } as const;
export default async function Page({ params }: { params: { id: string } }) {
  await requireUser(["ADMIN"]);
  const t = await db.supportTicket.findUnique({ where: { id: params.id }, include: { messages: { orderBy: { createdAt: "asc" } }, user: { select: { phone: true, store: { select: { title: true } } } } } });
  if (!t) notFound();
  return (
    <AppShell variant="admin" title={t.subject} actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-3 text-sm"><p>{t.user.store?.title ?? "—"} — <span dir="ltr">{t.user.phone}</span></p><Badge>{ST[t.status]}</Badge>
          <span className="flex gap-2">{(["OPEN", "IN_PROGRESS", "CLOSED"] as const).filter((s) => s !== t.status).map((s) => <ActionButton key={s} label={ST[s]} endpoint={`/api/admin/tickets/${t.id}`} method="PATCH" body={{ status: s }} />)}</span></Card>
        <Thread messages={[{ id: "first", isStaff: false, body: t.body, createdAt: t.createdAt }, ...t.messages]} />
        <Card><TicketReply endpoint={`/api/admin/tickets/${t.id}/messages`} /></Card>
      </div>
    </AppShell>
  );
}
