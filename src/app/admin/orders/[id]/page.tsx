import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali, formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/order-status";
import { requireUser } from "@/lib/session";

export const metadata = { title: "جزئیات سفارش | مدیریت" };
export const dynamic = "force-dynamic";

/** فقط‌خواندنی؛ اطلاعات مشتری عمداً نمایش داده نمی‌شود. */
export default async function Page({ params }: { params: { id: string } }) {
  await requireUser(["ADMIN"]);
  const o = await db.order.findUnique({
    where: { id: params.id },
    include: { store: { select: { title: true } }, items: true },
  });
  if (!o) notFound();
  return (
    <AppShell variant="admin" title="جزئیات سفارش" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p dir="ltr" className="text-lg font-extrabold">{o.code}</p>
            <p className="text-sm text-cocoa-700">{o.store.title} — {formatJalali(o.createdAt)}</p>
          </div>
          <Badge>{STATUS_LABEL[o.status]}</Badge>
        </Card>
        <Card className="text-sm">
          <h2 className="mb-2 font-bold">اقلام</h2>
          <ul className="space-y-1">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between">
                <span>{i.nameSnapshot} × {toFaDigits(i.quantity)}</span>
                <span>{formatToman(i.unitPriceToman * i.quantity)}</span>
              </li>
            ))}
            <li className="flex justify-between font-extrabold"><span>جمع کل</span><span>{formatToman(o.totalToman)}</span></li>
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
