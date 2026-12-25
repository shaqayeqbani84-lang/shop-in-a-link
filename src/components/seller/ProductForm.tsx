"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Trash2, X } from "lucide-react";
import { Alert, Button, Card, Field } from "@/components/ui";
import { Select, Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { formatToman, parseMoney, toFaDigits } from "@/lib/format";
import ImageManager from "./ImageManager";

type V = { color: string; size: string; extra: string; stock: string };
export type ProductInit = {
  id: string; name: string; description: string; priceToman: number; salePriceToman: number | null; stock: number; categoryId: string | null; isActive: boolean;
  variants: { color: string | null; size: string | null; extraPriceToman: number; stock: number }[]; images: { id: string; url: string }[];
};
const STEPS = ["اطلاعات محصول", "تصاویر", "قیمت و موجودی", "رنگ و سایز", "انتشار"];
const MAX_FILES = 8, MAX_MB = 3;

/** فرم مرحله‌ای محصول: اطلاعات ← تصاویر ← قیمت و موجودی ← رنگ و سایز ← انتشار. */
export default function ProductForm({ categories, initial }: { categories: { id: string; name: string }[]; initial?: ProductInit }) {
  const router = useRouter(); const toast = useToast(); const fileInput = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initial?.name ?? ""); const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [price, setPrice] = useState(initial ? String(initial.priceToman) : ""); const [sale, setSale] = useState(initial?.salePriceToman ? String(initial.salePriceToman) : "");
  const [stock, setStock] = useState(initial ? String(initial.stock) : "0"); const [isActive, setActive] = useState(initial?.isActive ?? true);
  const [variants, setVariants] = useState<V[]>((initial?.variants ?? []).map((v) => ({ color: v.color ?? "", size: v.size ?? "", extra: String(v.extraPriceToman), stock: String(v.stock) })));
  const [files, setFiles] = useState<File[]>([]);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const upd = (i: number, k: keyof V, val: string) => setVariants(variants.map((v, j) => (j === i ? { ...v, [k]: val } : v)));

  function addFiles(list: FileList | null) {
    if (!list) return; const next = [...files]; let msg = "";
    for (const f of Array.from(list)) {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { msg = "فقط تصویر JPG، PNG یا WebP مجاز است."; continue; }
      if (f.size > MAX_MB * 1024 * 1024) { msg = `حجم هر تصویر حداکثر ${toFaDigits(MAX_MB)} مگابایت است.`; continue; }
      if (next.length < MAX_FILES) next.push(f); else msg = `حداکثر ${toFaDigits(MAX_FILES)} تصویر.`;
    }
    setFiles(next); setError(msg); if (fileInput.current) fileInput.current.value = "";
  }
  function validate(s: number): string {
    if (s === 0 && name.trim().length < 2) return "نام محصول حداقل ۲ حرف است.";
    if (s === 2) {
      const p = parseMoney(price);
      if (p === null || p < 1000) return "قیمت معتبر وارد کنید (حداقل ۱٬۰۰۰ تومان).";
      if (sale.trim()) { const sp = parseMoney(sale); if (sp === null || sp >= p) return "قیمت تخفیفی باید کمتر از قیمت اصلی باشد."; }
      if (!variants.length && parseMoney(stock || "0") === null) return "موجودی معتبر نیست.";
    }
    if (s === 3 && variants.some((v) => !v.color.trim() && !v.size.trim())) return "هر تنوع باید رنگ یا سایز داشته باشد.";
    return "";
  }
  const go = (to: number) => { setError(""); setStep(to); };
  function next() { const e = validate(step); if (e) return setError(e); go(step + 1); }
  async function submit() {
    for (const s of [0, 2, 3]) { const e = validate(s); if (e) { setStep(s); return setError(e); } }
    setLoading(true); setError("");
    const body = {
      name, description, priceToman: parseMoney(price), salePriceToman: sale.trim() ? parseMoney(sale) : null, stock: parseMoney(stock || "0"), categoryId: categoryId || null, isActive,
      variants: variants.map((v) => ({ color: v.color.trim() || undefined, size: v.size.trim() || undefined, extraPriceToman: parseMoney(v.extra || "0"), stock: parseMoney(v.stock || "0") })),
    };
    const r = await (initial ? api("PATCH", `/api/seller/products/${initial.id}`, body) : api("POST", "/api/seller/products", body));
    if (!r.ok) { setLoading(false); return setError(r.error); }
    if (initial) { setLoading(false); toast("success", "محصول ذخیره شد."); return router.refresh(); }
    const id = r.data.id as string; let failed = 0;
    for (const f of files) {
      const fd = new FormData(); fd.append("file", f);
      try { const res = await fetch(`/api/seller/products/${id}/images`, { method: "POST", body: fd }); const j = await res.json().catch(() => null); if (!res.ok || !j?.ok) failed++; } catch { failed++; }
    }
    toast(failed ? "error" : "success", failed ? `محصول ساخته شد اما آپلود ${toFaDigits(failed)} تصویر ناموفق بود؛ از صفحه ویرایش دوباره امتحان کنید.` : "محصول ساخته شد.");
    router.push(`/dashboard/products/${id}`);
  }
  async function del() {
    if (!initial || !confirm("این محصول حذف شود؟")) return;
    const r = await api("DELETE", `/api/seller/products/${initial.id}`);
    if (!r.ok) return setError(r.error);
    toast("success", "محصول حذف شد."); router.push("/dashboard/products");
  }
  const last = step === STEPS.length - 1;
  const catName = categories.find((c) => c.id === categoryId)?.name;
  return (
    <div className="space-y-5">
      <ol aria-label="مراحل ثبت محصول" className="flex flex-wrap gap-2">
        {STEPS.map((t, i) => (
          <li key={t}><button type="button" aria-current={i === step ? "step" : undefined} onClick={() => i <= step && go(i)} disabled={i > step}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs ${i === step ? "bg-cocoa-800 text-white" : i < step ? "bg-cream-200" : "bg-white text-cocoa-700/60 shadow-soft"}`}>
            <span className="grid size-5 place-items-center rounded-full bg-white/30">{i < step ? <Check className="size-3" /> : toFaDigits(i + 1)}</span>{t}</button></li>))}
      </ol>
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (last) submit(); else next(); }} className="space-y-4">
        {step === 0 && (
          <Card className="space-y-4">
            <Field id="name" label="نام محصول" value={name} onChange={(e) => setName(e.target.value)} />
            <Textarea id="description" label="توضیحات" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Select id="category" label="دسته‌بندی" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}><option value="">بدون دسته</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          </Card>)}
        {step === 1 && (
          <Card className="space-y-3">
            {initial ? <ImageManager productId={initial.id} images={initial.images} /> : (
              <>
                <h2 className="font-bold">تصاویر محصول</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{previews.map((u, i) => (
                  <div key={u} className="relative overflow-hidden rounded-xl bg-cream-200"><img src={u} alt={`پیش‌نمایش ${toFaDigits(i + 1)}`} className="aspect-square w-full object-cover" />
                    <button type="button" aria-label="حذف تصویر" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute end-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-red-700"><X className="size-4" /></button></div>))}</div>
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addFiles(e.target.files)} />
                <Button type="button" variant="ghost" disabled={files.length >= MAX_FILES} onClick={() => fileInput.current?.click()}>انتخاب تصویر</Button>
                <p className="text-xs text-cocoa-700">تا {toFaDigits(MAX_FILES)} تصویر JPG، PNG یا WebP (هرکدام تا {toFaDigits(MAX_MB)} مگابایت). تصاویر هنگام «ساخت محصول» در مرحله آخر بارگذاری می‌شوند.</p>
              </>)}
          </Card>)}
        {step === 2 && (
          <Card className="grid gap-4 sm:grid-cols-2">
            <Field id="price" label="قیمت (تومان)" ltr inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
            <Field id="sale" label="قیمت با تخفیف (اختیاری)" ltr inputMode="numeric" value={sale} onChange={(e) => setSale(e.target.value)} />
            <Field id="stock" label="موجودی" ltr inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} disabled={variants.length > 0} hint={variants.length ? "موجودی از مجموع تنوع‌ها محاسبه می‌شود." : undefined} />
          </Card>)}
        {step === 3 && (
          <Card className="space-y-3">
            <div className="flex items-center justify-between"><h2 className="font-bold">رنگ و سایز</h2>
              <Button type="button" variant="ghost" onClick={() => setVariants([...variants, { color: "", size: "", extra: "0", stock: "0" }])} disabled={variants.length >= 20}><Plus className="size-4" aria-hidden />افزودن</Button></div>
            {variants.length === 0 && <p className="text-sm text-cocoa-700">اگر محصول رنگ یا سایز ندارد، از این مرحله عبور کنید.</p>}
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-2 items-end gap-3 sm:grid-cols-5">
                <Field id={`vc${i}`} label="رنگ" value={v.color} onChange={(e) => upd(i, "color", e.target.value)} />
                <Field id={`vs${i}`} label="سایز" value={v.size} onChange={(e) => upd(i, "size", e.target.value)} />
                <Field id={`ve${i}`} label="افزایش قیمت" ltr inputMode="numeric" value={v.extra} onChange={(e) => upd(i, "extra", e.target.value)} />
                <Field id={`vk${i}`} label="موجودی" ltr inputMode="numeric" value={v.stock} onChange={(e) => upd(i, "stock", e.target.value)} />
                <button type="button" aria-label="حذف تنوع" className="grid size-11 place-items-center text-red-700" onClick={() => setVariants(variants.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
              </div>))}
          </Card>)}
        {last && (
          <Card className="space-y-3 text-sm">
            <h2 className="font-bold">مرور و انتشار</h2>
            <ul className="space-y-1 text-cocoa-700"><li>نام: <b className="text-cocoa-800">{name || "—"}</b></li><li>دسته: {catName ?? "بدون دسته"}</li>
              <li>قیمت: {parseMoney(price) !== null ? formatToman(parseMoney(price)!) : "—"}{sale.trim() && parseMoney(sale) !== null ? ` (تخفیف: ${formatToman(parseMoney(sale)!)})` : ""}</li>
              <li>موجودی: {variants.length ? `${toFaDigits(variants.reduce((n, v) => n + (parseMoney(v.stock || "0") ?? 0), 0))} (در ${toFaDigits(variants.length)} تنوع)` : toFaDigits(parseMoney(stock || "0") ?? 0)}</li>
              <li>تصاویر: {toFaDigits(initial ? initial.images.length : files.length)}</li></ul>
            <label className="flex items-center gap-2"><input type="checkbox" checked={isActive} onChange={(e) => setActive(e.target.checked)} className="size-5" />محصول فعال باشد (در فروشگاه نمایش داده شود)</label>
          </Card>)}
        {error && <Alert kind="error">{error}</Alert>}
        <div className="flex flex-wrap gap-3">
          {step > 0 && <Button type="button" variant="ghost" onClick={() => go(step - 1)}>مرحله قبل</Button>}
          {last ? <Button type="submit" loading={loading}>{initial ? "ذخیره تغییرات" : "ساخت و انتشار محصول"}</Button> : <Button type="submit">مرحله بعد</Button>}
          {initial && <Button type="button" variant="ghost" onClick={del}>حذف محصول</Button>}
        </div>
      </form>
    </div>
  );
}
