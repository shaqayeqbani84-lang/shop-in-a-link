import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import MarkReadButton from "@/components/seller/MarkReadButton";
import { Card, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "اعلان‌ها | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const { store } = await requireSeller();
  const items = await db.notification.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <AppShell title="اعلان‌ها" actions={<LogoutButton />}>
      {items.length === 0 ? <EmptyState title="اعلانی وجود ندارد" text="سفارش جدید و پرداخت‌ها اینجا اعلام می‌شود." /> : (
        <div className="space-y-3"><MarkReadButton />
          {items.map((n) => (
            <Card key={n.id} className={n.readAt ? "opacity-70" : "border-s-4 border-clay-500"}>
              <p className="font-bold">{n.title}</p><p className="text-xs text-cocoa-700">{formatJalali(n.createdAt)}</p>
              {n.orderId && <Link href={`/dashboard/orders/${n.orderId}`} className="mt-1 inline-block text-sm underline">مشاهده سفارش</Link>}
            </Card>))}
        </div>)}
    </AppShell>
  );
}
