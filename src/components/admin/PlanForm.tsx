"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { parseMoney } from "@/lib/format";

export type PlanInit = { id?: string; slug?: string; name: string; priceToman: number; maxProducts: number; durationDays: number; allowOnline: boolean; advancedReports: boolean; isActive: boolean; features: string[] };
export default function PlanForm({ initial }: { initial?: PlanInit }) {
  const router = useRouter(); const toast = useToast();
  const [v, setV] = useState({ slug: "", name: initial?.name ?? "", price: String(initial?.priceToman ?? 0), max: String(initial?.maxProducts ?? 10), days: String(initial?.durationDays ?? 30), allowOnline: initial?.allowOnline ?? false, advancedReports: initial?.advancedReports ?? false, isActive: initial?.isActive ?? true, features: (initial?.features ?? []).join("\n") });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const body = { ...(initial?.id ? {} : { slug: v.slug }), name: v.name, priceToman: parseMoney(v.price), maxProducts: parseMoney(v.max), durationDays: parseMoney(v.days), allowOnline: v.allowOnline, advancedReports: v.advancedReports, isActive: v.isActive, features: v.features.split("\n").map((s) => s.trim()).filter(Boolean) };
    const r = await (initial?.id ? api("PATCH", `/api/admin/plans/${initial.id}`, body) : api("POST", "/api/admin/plans", body)); setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("success", "پلن ذخیره شد."); router.refresh();
  }
  const cb = (k: "allowOnline" | "advancedReports" | "isActive", label: string) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.checked })} />{label}</label>;
  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {!initial?.id && <Field id={`slug${initial?.id ?? ""}`} label="شناسه پلن (انگلیسی)" ltr value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value })} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`n${initial?.id ?? "new"}`} label="نام" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        <Field id={`p${initial?.id ?? "new"}`} label="قیمت ماهانه (تومان)" ltr inputMode="numeric" value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} />
        <Field id={`m${initial?.id ?? "new"}`} label="سقف محصول" ltr inputMode="numeric" value={v.max} onChange={(e) => setV({ ...v, max: e.target.value })} />
        <Field id={`d${initial?.id ?? "new"}`} label="مدت (روز)" ltr inputMode="numeric" value={v.days} onChange={(e) => setV({ ...v, days: e.target.value })} />
      </div>
      <Textarea id={`f${initial?.id ?? "new"}`} label="ویژگی‌ها (هر خط یک مورد)" value={v.features} onChange={(e) => setV({ ...v, features: e.target.value })} />
      {cb("allowOnline", "پرداخت آنلاین")}{cb("advancedReports", "گزارش‌های پیشرفته")}{cb("isActive", "فعال (قابل نمایش برای فروشنده)")}
      {error && <Alert kind="error">{error}</Alert>}<Button type="submit" loading={busy}>{initial?.id ? "ذخیره" : "ساخت پلن"}</Button>
    </form>
  );
}
