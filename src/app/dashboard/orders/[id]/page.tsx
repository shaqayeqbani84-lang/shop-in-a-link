import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import OrderStatusActions from "@/components/seller/OrderStatusActions";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali, formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL, nextStatuses } from "@/lib/order-status";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "جزئیات سفارش | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: { id: string } }) {
  const { store } = await requireSeller();
  const o = await db.order.findFirst({ where: { id: params.id, storeId: store.id }, include: { address: true, items: true, payments: true } }); // مالکیت
  if (!o) notFound();
  const pm = o.payments[0]?.method;
  return (
    <AppShell title="جزئیات سفارش" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div><p dir="ltr" className="text-lg font-extrabold">{o.code}</p><p className="text-sm text-cocoa-700">{formatJalali(o.createdAt)}</p></div>
          <Badge>{STATUS_LABEL[o.status]}</Badge>
        </Card>
        <Card className="space-y-1 text-sm"><h2 className="mb-2 font-bold">اطلاعات مشتری</h2>
          <p>{o.address.fullName} — <span dir="ltr">{o.address.phone}</span></p>
          <p>{o.address.province}، {o.address.city}، {o.address.line}</p><p>کد پستی: {toFaDigits(o.address.postalCode)}</p>
          {o.note && <p className="text-cocoa-700">توضیح مشتری: {o.note}</p>}</Card>
        <Card className="text-sm"><h2 className="mb-2 font-bold">اقلام</h2>
          <ul className="space-y-1">{o.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.nameSnapshot} × {toFaDigits(i.quantity)}</span><span>{formatToman(i.unitPriceToman * i.quantity)}</span></li>)}
            <li className="flex justify-between border-t border-cocoa-700/10 pt-2 text-cocoa-700"><span>هزینه ارسال</span><span>{formatToman(o.shippingToman)}</span></li>
            <li className="flex justify-between font-extrabold"><span>جمع کل</span><span>{formatToman(o.totalToman)}</span></li></ul>
          <p className="mt-3 text-cocoa-700">روش پرداخت انتخابی: {pm === "ONLINE" ? "پرداخت آنلاین" : pm === "CARD_TO_CARD" ? "کارت‌به‌کارت" : "—"} (تأیید خودکار پرداخت در فاز ۵)</p></Card>
        <Card><h2 className="mb-3 font-bold">تغییر وضعیت</h2><OrderStatusActions orderId={o.id} options={nextStatuses(o.status).map((s) => ({ status: s, label: STATUS_LABEL[s] }))} /></Card>
      </div>
    </AppShell>
  );
}
