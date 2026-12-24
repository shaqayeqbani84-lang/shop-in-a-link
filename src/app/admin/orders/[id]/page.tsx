import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import { Badge, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalaliTime, formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/order-status";
import { requireUser } from "@/lib/session";
export const metadata = { title: "جزئیات سفارش | مدیریت" };
export const dynamic = "force-dynamic";
const BY: Record<string, string> = { CUSTOMER: "مشتری", SELLER: "فروشنده", GATEWAY: "درگاه پرداخت", SYSTEM: "سیستم" };
const PAY: Record<string, string> = { PENDING: "در انتظار", PAID: "پرداخت‌شده", FAILED: "ناموفق", REJECTED: "ردشده" };

/** نمای ادمین: اقلام، مبلغ، پرداخت و تاریخچه؛ نام/موبایل/نشانی مشتری عمداً نمایش داده نمی‌شود. */
export default async function Page({ params }: { params: { id: string } }) {
  await requireUser(["ADMIN"]);
  const o = await db.order.findUnique({ where: { id: params.id }, include: { store: { select: { title: true, username: true } }, items: true, payments: true, statusLogs: { orderBy: { createdAt: "asc" } } } });
  if (!o) notFound();
  const pay = o.payments[0];
  return (
    <AppShell variant="admin" title={`سفارش ${o.code}`} actions={<LogoutButton />}>
      <div className="space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div><p dir="ltr" className="text-lg font-extrabold">{o.code}</p><p className="text-cocoa-700">{formatJalaliTime(o.createdAt)} — <Link href={`/store/${o.store.username}`} className="underline">{o.store.title}</Link></p></div>
          <Badge>{STATUS_LABEL[o.status]}</Badge>
        </Card>
        <Card className="text-sm"><h2 className="mb-2 font-bold">اقلام</h2>
          <ul className="space-y-1">{o.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.nameSnapshot} × {toFaDigits(i.quantity)}</span><span>{formatToman(i.unitPriceToman * i.quantity)}</span></li>)}
            <li className="flex justify-between border-t border-cocoa-700/10 pt-2 text-cocoa-700"><span>ارسال{o.shippingMethod ? ` (${o.shippingMethod})` : ""}</span><span>{formatToman(o.shippingToman)}</span></li>
            <li className="flex justify-between font-extrabold"><span>جمع کل</span><span>{formatToman(o.totalToman)}</span></li></ul></Card>
        {pay && <Card className="text-sm"><h2 className="mb-2 font-bold">پرداخت</h2><p>{pay.method === "ONLINE" ? "پرداخت آنلاین" : "کارت‌به‌کارت"} — <Badge>{PAY[pay.status]}</Badge>{pay.isSandbox && <span className="ms-2 text-red-700">(آزمایشی؛ واقعی نیست)</span>}</p></Card>}
        <Card className="text-sm"><h2 className="mb-2 font-bold">تاریخچه وضعیت</h2>
          <ol className="space-y-1"><li className="flex justify-between"><span>ثبت سفارش توسط مشتری</span><span className="text-cocoa-700">{formatJalaliTime(o.createdAt)}</span></li>
            {o.statusLogs.filter((l) => l.fromStatus).map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.fromStatus ? STATUS_LABEL[l.fromStatus] : ""} ← <b>{STATUS_LABEL[l.toStatus]}</b> <span className="text-xs text-cocoa-700">({BY[l.by] ?? l.by})</span></span><span className="text-cocoa-700">{formatJalaliTime(l.createdAt)}</span></li>)}</ol></Card>
        <Link href="/admin/orders" className="inline-block text-sm font-bold underline">بازگشت به فهرست سفارش‌ها</Link>
      </div>
    </AppShell>
  );
}
