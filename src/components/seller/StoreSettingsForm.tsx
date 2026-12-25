"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Alert, Button, Field } from "@/components/ui";
import { Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { parseMoney } from "@/lib/format";
import { THEMES, THEME_KEYS } from "@/lib/theme";

type SM = { id: string; name: string; feeToman: number };
type Init = { title: string; description: string; instagram: string; telegram: string; contactPhone: string; contactEmail: string; themeColor: string; shippingMethods: SM[] };
export default function StoreSettingsForm({ initial }: { initial: Init }) {
  const router = useRouter(); const toast = useToast();
  const [v, setV] = useState({ ...initial, ship: initial.shippingMethods.map((m) => ({ id: m.id, name: m.name, fee: String(m.feeToman) })) });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const set = (k: keyof Omit<typeof v, "ship">) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const body = {
      title: v.title, description: v.description, instagram: v.instagram, telegram: v.telegram, contactPhone: v.contactPhone, contactEmail: v.contactEmail, themeColor: v.themeColor,
      shippingMethods: v.ship.map((m, i) => ({ id: m.id || `m${i + 1}`, name: m.name, feeToman: parseMoney(m.fee || "0") })),
    };
    const r = await api("PATCH", "/api/seller/store", body); setLoading(false);
    if (!r.ok) return setError(r.error);
    toast("success", "تنظیمات ذخیره شد."); router.refresh();
  }
  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field id="title" label="نام فروشگاه" value={v.title} onChange={set("title")} />
      <Textarea id="description" label="توضیحات فروشگاه" value={v.description} onChange={set("description")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contactPhone" label="تلفن تماس" ltr inputMode="tel" value={v.contactPhone} onChange={set("contactPhone")} />
        <Field id="contactEmail" label="ایمیل (اختیاری)" ltr value={v.contactEmail} onChange={set("contactEmail")} />
        <Field id="instagram" label="آیدی اینستاگرام" ltr value={v.instagram} onChange={set("instagram")} />
        <Field id="telegram" label="آیدی تلگرام" ltr value={v.telegram} onChange={set("telegram")} />
      </div>
      <fieldset><legend className="mb-2 text-sm font-bold">رنگ‌بندی فروشگاه</legend>
        <div className="flex flex-wrap gap-3">{THEME_KEYS.map((k) => (
          <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm ${v.themeColor === k ? "border-cocoa-800 bg-cream-100 font-bold" : "border-cocoa-700/25 bg-white"}`}>
            <input type="radio" name="theme" value={k} checked={v.themeColor === k} onChange={() => setV({ ...v, themeColor: k })} className="sr-only" />
            <span aria-hidden className="size-4 rounded-full" style={{ background: THEMES[k].swatch }} />{THEMES[k].label}
          </label>))}</div>
      </fieldset>
      <fieldset className="space-y-3"><legend className="mb-1 text-sm font-bold">روش‌های ارسال (حداکثر ۳)</legend>
        {v.ship.map((m, i) => (
          <div key={m.id + i} className="grid grid-cols-[1fr_8rem_auto] items-end gap-3">
            <Field id={`sn${i}`} label="نام روش" value={m.name} onChange={(e) => setV({ ...v, ship: v.ship.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
            <Field id={`sf${i}`} label="هزینه (تومان)" ltr inputMode="numeric" value={m.fee} onChange={(e) => setV({ ...v, ship: v.ship.map((x, j) => (j === i ? { ...x, fee: e.target.value } : x)) })} />
            <button type="button" aria-label="حذف روش ارسال" className="grid size-11 place-items-center text-red-700 disabled:opacity-40" disabled={v.ship.length <= 1} onClick={() => setV({ ...v, ship: v.ship.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>
          </div>))}
        <Button type="button" variant="ghost" disabled={v.ship.length >= 3} onClick={() => setV({ ...v, ship: [...v.ship, { id: "m" + Date.now().toString(36).slice(-6), name: "", fee: "0" }] })}><Plus className="size-4" aria-hidden />افزودن روش ارسال</Button>
        <p className="text-xs text-cocoa-700">هزینه ۰ یعنی ارسال رایگان یا تحویل حضوری.</p>
      </fieldset>
      {error && <Alert kind="error">{error}</Alert>}
      <Button type="submit" loading={loading}>ذخیره تغییرات</Button>
    </form>
  );
}
