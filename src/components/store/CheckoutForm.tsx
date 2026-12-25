"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { Textarea } from "@/components/ui/forms";
import { api } from "@/lib/client";
import { formatToman } from "@/lib/format";

type Ship = { id: string; name: string; feeToman: number };
export default function CheckoutForm({ slug, methods, shipping, subtotal }: { slug: string; methods: { card: boolean; online: boolean }; shipping: Ship[]; subtotal: number }) {
  const router = useRouter();
  const key = useRef(typeof crypto !== "undefined" ? crypto.randomUUID() : ""); // برای جلوگیری از ثبت دوباره
  const [v, setV] = useState({ fullName: "", phone: "", province: "", city: "", postalCode: "", line: "", note: "", paymentMethod: methods.card ? "CARD_TO_CARD" : "ONLINE" });
  const [shipId, setShipId] = useState(shipping[0]?.id ?? "");
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const fee = shipping.find((s) => s.id === shipId)?.feeToman ?? 0;
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const r = await api("POST", `/api/store/${slug}/checkout`, { ...v, note: v.note || undefined, shippingId: shipId, idempotencyKey: key.current });
    if (!r.ok) { setLoading(false); return setError(r.error); }
    router.push(`/store/${slug}/done/${r.data.code}`);
  }
  const box = "flex items-center justify-between gap-3 rounded-xl border border-cocoa-700/20 bg-white px-4 py-3 text-sm";
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="fullName" label="نام و نام خانوادگی" autoComplete="name" value={v.fullName} onChange={set("fullName")} />
        <Field id="phone" label="شماره موبایل" ltr inputMode="numeric" autoComplete="tel" value={v.phone} onChange={set("phone")} hint="برای پیگیری سفارش از همین شماره استفاده می‌شود" />
        <div className="grid gap-4 sm:grid-cols-2"><Field id="province" label="استان" value={v.province} onChange={set("province")} /><Field id="city" label="شهر" value={v.city} onChange={set("city")} /></div>
        <Field id="postalCode" label="کد پستی" ltr inputMode="numeric" value={v.postalCode} onChange={set("postalCode")} />
        <Textarea id="line" label="نشانی کامل" value={v.line} onChange={set("line")} />
        <Textarea id="note" label="توضیحات سفارش (اختیاری)" value={v.note} onChange={set("note")} />
        <fieldset className="space-y-2"><legend className="mb-1 text-sm font-bold">روش ارسال</legend>
          {shipping.map((s) => (
            <label key={s.id} className={box}><span className="flex items-center gap-3"><input type="radio" name="ship" value={s.id} checked={shipId === s.id} onChange={() => setShipId(s.id)} className="size-4" />{s.name}</span><span className="text-cocoa-700">{s.feeToman ? formatToman(s.feeToman) : "رایگان"}</span></label>))}
        </fieldset>
        <fieldset className="space-y-2"><legend className="mb-1 text-sm font-bold">روش پرداخت</legend>
          {(methods.card ? [["CARD_TO_CARD", "کارت‌به‌کارت"]] : []).concat(methods.online ? [["ONLINE", "پرداخت آنلاین"]] : []).map(([val, label]) => (
            <label key={val} className={box}><span className="flex items-center gap-3"><input type="radio" name="pm" value={val} checked={v.paymentMethod === val} onChange={set("paymentMethod")} className="size-4" />{label}</span></label>))}
          <p className="text-xs text-cocoa-700">دستورالعمل پرداخت بعد از ثبت سفارش نمایش داده می‌شود.</p>
        </fieldset>
        {error && <Alert kind="error">{error}</Alert>}
        <Button type="submit" loading={loading} className="w-full">ثبت سفارش</Button>
      </form>
      <aside className="h-fit space-y-2 rounded-2xl bg-white p-5 text-sm shadow-soft">
        <h2 className="font-bold">خلاصه سفارش</h2>
        <p className="flex justify-between"><span>جمع محصولات</span><span>{formatToman(subtotal)}</span></p>
        <p className="flex justify-between"><span>هزینه ارسال</span><span>{fee ? formatToman(fee) : "رایگان"}</span></p>
        <p className="flex justify-between text-base font-extrabold"><span>جمع کل</span><span>{formatToman(subtotal + fee)}</span></p>
        <p className="text-xs text-cocoa-700">مبلغ نهایی هنگام ثبت سفارش از قیمت‌های فروشگاه محاسبه می‌شود.</p>
      </aside>
    </div>
  );
}
