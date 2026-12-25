import Link from "next/link";
import { notFound } from "next/navigation";
import OnlinePayButton from "@/components/store/OnlinePayButton";
import ReceiptUpload from "@/components/store/ReceiptUpload";
import { Alert, ButtonLink } from "@/components/ui";
import { db } from "@/lib/db";
import { formatCard } from "@/lib/card";
import { formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/order-status";
export const dynamic = "force-dynamic";
export const metadata = { title: "سفارش ثبت شد", robots: { index: false } };
const MSG: Record<string, [string, "success" | "error" | "info"]> = {
  ok: ["پرداخت با موفقیت انجام شد.", "success"], cancel: ["پرداخت لغو شد. می‌توانید دوباره تلاش کنید.", "error"],
  failed: ["پرداخت تأیید نشد. اگر مبلغی کسر شده، به‌طور خودکار برمی‌گردد؛ دوباره تلاش کنید.", "error"], error: ["در تأیید پرداخت خطایی رخ داد. چند دقیقه بعد همین صفحه را دوباره باز کنید.", "error"],
};
/** فقط کد، مبلغ، وضعیت و دستور پرداخت نمایش داده می‌شود؛ نام و نشانی مشتری هرگز. */
export default async function Page({ params, searchParams }: { params: { slug: string; code: string }; searchParams: { pay?: string } }) {
  if (!/^SL-[A-Z0-9]{8}$/.test(params.code)) notFound();
  const o = await db.order.findFirst({ where: { code: params.code, store: { username: params.slug.toLowerCase() } }, include: { items: true, store: { select: { cardNumber: true, cardHolder: true } }, payments: { include: { receipt: { select: { id: true } } } } } });
  if (!o) notFound();
  const pay = o.payments[0];
  const waiting = o.status === "AWAITING_PAYMENT" || o.status === "AWAITING_PAYMENT_REVIEW";
  const note = searchParams.pay ? MSG[searchParams.pay] : undefined;
  return (
    <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white p-8 text-center shadow-soft">
      <h1 className="text-2xl font-extrabold">سفارش شما ثبت شد</h1>
      <p>کد پیگیری: <span dir="ltr" className="block text-2xl font-extrabold tracking-wider">{o.code}</span></p>
      <p className="text-sm">مبلغ قابل پرداخت: <b>{formatToman(o.totalToman)}</b> — وضعیت: <b>{STATUS_LABEL[o.status]}</b></p>
      {note && <Alert kind={note[1]}>{note[0]}</Alert>}
      <div className="rounded-2xl bg-cream-100 p-4 text-start text-sm"><h2 className="mb-2 font-bold">خلاصه خرید</h2>
        <ul className="space-y-1">{o.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.nameSnapshot} × {toFaDigits(i.quantity)}</span><span>{formatToman(i.unitPriceToman * i.quantity)}</span></li>)}
          <li className="flex justify-between border-t border-cocoa-700/10 pt-1 text-cocoa-700"><span>هزینه ارسال{o.shippingMethod ? ` (${o.shippingMethod})` : ""}</span><span>{o.shippingToman ? formatToman(o.shippingToman) : "رایگان"}</span></li>
          <li className="flex justify-between font-extrabold"><span>جمع کل</span><span>{formatToman(o.totalToman)}</span></li></ul></div>
      {pay?.method === "CARD_TO_CARD" && waiting && pay.status !== "PAID" && (
        <div className="space-y-3 rounded-2xl bg-cream-100 p-4 text-sm">
          <p className="font-bold">پرداخت کارت‌به‌کارت</p>
          <p>مبلغ را به این کارت واریز کنید:</p>
          <p dir="ltr" className="text-xl font-extrabold tracking-wider">{toFaDigits(formatCard(o.store.cardNumber ?? ""))}</p>
          <p>به نام: <b>{o.store.cardHolder}</b></p>
          {pay.status === "REJECTED" && <Alert kind="error">رسید قبلی تأیید نشد{pay.rejectReason ? `: ${pay.rejectReason}` : ""}. رسید جدید ارسال کنید.</Alert>}
          {pay.receipt && pay.status === "PENDING" ? <Alert kind="success">رسید شما ارسال شد و منتظر تأیید فروشنده است. در صورت نیاز می‌توانید رسید جدید بفرستید.</Alert> : null}
          <ReceiptUpload code={o.code} replace={!!pay.receipt} />
        </div>)}
      {pay?.method === "ONLINE" && o.status === "AWAITING_PAYMENT" && (pay.status === "PENDING" || pay.status === "FAILED") && <div className="space-y-2">{pay.isSandbox && <Alert kind="error">درگاه آزمایشی؛ پرداخت واقعی نیست.</Alert>}<OnlinePayButton code={o.code} /></div>}
      <p className="text-sm text-cocoa-700">این کد را نگه دارید. برای پیگیری به کد و شماره موبایل ثبت‌شده نیاز دارید.</p>
      <div className="flex flex-col gap-2"><ButtonLink href="/track" variant="ghost">پیگیری سفارش</ButtonLink><Link href={`/store/${params.slug}`} className="text-sm underline">بازگشت به فروشگاه</Link></div>
    </div>
  );
}
