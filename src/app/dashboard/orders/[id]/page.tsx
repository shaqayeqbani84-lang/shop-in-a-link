import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import OrderStatusActions from "@/components/seller/OrderStatusActions";
import PaymentActions from "@/components/seller/PaymentActions";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalaliTime, formatJalali, formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL, nextStatuses } from "@/lib/order-status";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "جزئیات سفارش | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
const BY: Record<string, string> = { CUSTOMER: "مشتری", SELLER: "فروشنده", GATEWAY: "درگاه پرداخت", SYSTEM: "سیستم" };
const PAY_LABEL = { PENDING: "در انتظار", PAID: "پرداخت‌شده", FAILED: "ناموفق", REJECTED: "ردشده" } as const;

export default async function Page({ params }: { params: { id: string } }) {
  const { store } = await requireSeller();
  const o = await db.order.findFirst({ where: { id: params.id, storeId: store.id }, include: { address: true, items: true, statusLogs: { orderBy: { createdAt: "asc" } }, payments: { include: { receipt: { select: { id: true } } } } } }); // مالکیت
  if (!o) notFound();
  const pay = o.payments[0];
  const canDecide = pay?.method === "CARD_TO_CARD" && pay.status === "PENDING" && (o.status === "AWAITING_PAYMENT" || o.status === "AWAITING_PAYMENT_REVIEW");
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
            <li className="flex justify-between border-t border-cocoa-700/10 pt-2 text-cocoa-700"><span>هزینه ارسال{o.shippingMethod ? ` (${o.shippingMethod})` : ""}</span><span>{formatToman(o.shippingToman)}</span></li>
            <li className="flex justify-between font-extrabold"><span>جمع کل</span><span>{formatToman(o.totalToman)}</span></li></ul></Card>
        {pay && (
          <Card className="space-y-3 text-sm"><h2 className="font-bold">پرداخت</h2>
            <p>{pay.method === "ONLINE" ? "پرداخت آنلاین" : "کارت‌به‌کارت"} — <Badge>{PAY_LABEL[pay.status]}</Badge>{pay.isSandbox && <span className="ms-2 text-red-700">(آزمایشی؛ واقعی نیست)</span>}</p>
            {pay.refId && <p dir="ltr" className="text-cocoa-700">Ref: {pay.refId}</p>}
            {pay.rejectReason && <p className="text-red-700">دلیل رد: {pay.rejectReason}</p>}
            {pay.receipt && <div><p className="mb-2 font-bold">رسید مشتری</p><a href={`/api/seller/payments/${pay.id}/receipt`} target="_blank" rel="noopener noreferrer"><img src={`/api/seller/payments/${pay.id}/receipt`} alt="رسید پرداخت" className="max-h-80 rounded-xl border border-cocoa-700/10" /></a></div>}
            {canDecide && <PaymentActions paymentId={pay.id} />}
          </Card>)}
        <Card className="text-sm"><h2 className="mb-3 font-bold">تاریخچه وضعیت</h2>
          <ol className="space-y-2">
            <li className="flex justify-between gap-3"><span>ثبت سفارش توسط مشتری</span><span className="text-cocoa-700">{formatJalaliTime(o.createdAt)}</span></li>
            {o.statusLogs.filter((l) => l.fromStatus).map((l) => (
              <li key={l.id} className="flex justify-between gap-3"><span>{l.fromStatus ? STATUS_LABEL[l.fromStatus] : ""} ← <b>{STATUS_LABEL[l.toStatus]}</b> <span className="text-xs text-cocoa-700">({BY[l.by] ?? l.by})</span></span><span className="text-cocoa-700">{formatJalaliTime(l.createdAt)}</span></li>))}
          </ol>
        </Card>
        <Card><h2 className="mb-3 font-bold">تغییر وضعیت</h2><OrderStatusActions orderId={o.id} options={nextStatuses(o.status).map((s) => ({ status: s, label: STATUS_LABEL[s] }))} /></Card>
      </div>
    </AppShell>
  );
}
