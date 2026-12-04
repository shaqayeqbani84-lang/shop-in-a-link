import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import Thread from "@/components/Thread";
import TicketReply from "@/components/TicketReply";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
export const dynamic = "force-dynamic";
const ST = { OPEN: "باز", IN_PROGRESS: "در حال بررسی", CLOSED: "بسته" } as const;
export default async function Page({ params }: { params: { id: string } }) {
  const user = await requireUser(["SELLER"]);
  const t = await db.supportTicket.findFirst({ where: { id: params.id, userId: user.id }, include: { messages: { orderBy: { createdAt: "asc" } } } }); // مالکیت
  if (!t) notFound();
  return (
    <AppShell title={t.subject} actions={<LogoutButton />}>
      <div className="space-y-5"><p><Badge>{ST[t.status]}</Badge></p>
        <Thread messages={[{ id: "first", isStaff: false, body: t.body, createdAt: t.createdAt }, ...t.messages]} />
        <Card><TicketReply endpoint={`/api/seller/tickets/${t.id}/messages`} /></Card></div>
    </AppShell>
  );
}
