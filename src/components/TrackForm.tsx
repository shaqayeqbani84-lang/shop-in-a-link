"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { Alert, Button, Card, Field } from "@/components/ui";
import { api } from "@/lib/client";
import { formatJalali, formatToman, toFaDigits } from "@/lib/format";
import { STATUS_LABEL, TIMELINE, timelineIndex, type OrderStatusKey } from "@/lib/order-status";

type Result = { code: string; status: OrderStatusKey; createdAt: string; storeTitle: string; shippingToman: number; totalToman: number; items: { name: string; quantity: number; unitPriceToman: number }[] };
export default function TrackForm() {
  const [code, setCode] = useState(""); const [phone, setPhone] = useState(""); const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const [res, setRes] = useState<Result | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError(""); setRes(null);
    const r = await api("POST", "/api/track", { code, phone }); setLoading(false);
    if (!r.ok) return setError(r.error);
    setRes(r.data.order as Result);
  }
  const idx = res ? timelineIndex(res.status) : 0;
  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="code" label="کد پیگیری" ltr placeholder="SL-XXXXXXXX" value={code} onChange={(e) => setCode(e.target.value)} />
        <Field id="phone" label="شماره موبایل ثبت‌شده در سفارش" ltr inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} />
        {error && <Alert kind="error">{error}</Alert>}
        <Button type="submit" loading={loading} className="w-full">مشاهده وضعیت</Button>
      </form>
      {res && (
        <Card className="space-y-4">
          <div className="flex justify-between text-sm"><span>{res.storeTitle}</span><span dir="ltr" className="font-bold">{res.code}</span></div>
          <p className="text-sm text-cocoa-700">ثبت‌شده در {formatJalali(new Date(res.createdAt))}</p>
          {res.status === "CANCELLED" ? <Alert kind="error">این سفارش لغو شده است.</Alert> : (
            <ol className="space-y-2">{TIMELINE.map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-sm"><span className={`grid size-6 place-items-center rounded-full ${i <= idx ? "bg-cocoa-800 text-white" : "bg-cream-200"}`}>{i <= idx ? <Check className="size-4" /> : null}</span><span className={i === idx ? "font-bold" : ""}>{t}</span></li>))}
            </ol>)}
          <p className="text-sm">وضعیت فعلی: <b>{STATUS_LABEL[res.status]}</b></p>
          <ul className="space-y-1 border-t border-cocoa-700/10 pt-3 text-sm">{res.items.map((i, k) => <li key={k} className="flex justify-between"><span>{i.name} × {toFaDigits(i.quantity)}</span><span>{formatToman(i.unitPriceToman * i.quantity)}</span></li>)}
            <li className="flex justify-between text-cocoa-700"><span>هزینه ارسال</span><span>{formatToman(res.shippingToman)}</span></li>
            <li className="flex justify-between font-extrabold"><span>جمع کل</span><span>{formatToman(res.totalToman)}</span></li></ul>
        </Card>
      )}
    </div>
  );
}
