"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { formatToman } from "@/lib/format";

type V = { id: string; color: string | null; size: string | null; extra: number; stock: number };
const DOTS: Record<string, string> = { قرمز: "#dc2626", آبی: "#2563eb", مشکی: "#111827", سفید: "#f9fafb", بژ: "#d9c3a5", کرم: "#f3e5c8", سبز: "#16a34a", صورتی: "#ec4899", زرد: "#facc15", خاکستری: "#9ca3af", قهوه‌ای: "#78350f", نارنجی: "#f97316", بنفش: "#7c3aed", سرمه‌ای: "#1e3a8a", طلایی: "#d4a017", نقره‌ای: "#c0c0c0" };

/** انتخاب رنگ و سایز با دکمه‌های واضح؛ ترکیب ناموجود غیرفعال است. */
export default function AddToCart({ slug, productId, unit, variants, stock }: { slug: string; productId: string; unit: number; variants: V[]; stock: number }) {
  const router = useRouter(); const toast = useToast();
  const colors = [...new Set(variants.map((v) => v.color).filter((c): c is string => !!c))];
  const sizes = [...new Set(variants.map((v) => v.size).filter((s): s is string => !!s))];
  const first = variants.find((v) => v.stock > 0) ?? variants[0];
  const [color, setColor] = useState<string | null>(first?.color ?? null);
  const [size, setSize] = useState<string | null>(first?.size ?? null);
  const [qty, setQty] = useState(1); const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [added, setAdded] = useState(false);
  const find = (c: string | null, s: string | null) => variants.find((v) => (v.color ?? null) === c && (v.size ?? null) === s);
  const sel = variants.length ? find(color, size) : undefined;
  const max = variants.length ? Math.min(sel?.stock ?? 0, 20) : Math.min(stock, 20);
  const pickColor = (c: string) => { setColor(c); setQty(1); if (sizes.length && !(find(c, size)?.stock)) setSize(variants.find((v) => v.color === c && v.stock > 0)?.size ?? size); };
  const pickSize = (s: string) => { setSize(s); setQty(1); if (colors.length && !(find(color, s)?.stock)) setColor(variants.find((v) => v.size === s && v.stock > 0)?.color ?? color); };
  async function add() {
    setLoading(true); setError("");
    const r = await api("POST", `/api/store/${slug}/cart/items`, { productId, variantId: variants.length ? sel?.id ?? null : null, quantity: qty });
    setLoading(false);
    if (!r.ok) return setError(r.error);
    toast("success", "به سبد خرید اضافه شد."); setAdded(true); router.refresh();
  }
  const chip = (on: boolean, off: boolean) => `flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${on ? "border-cocoa-800 bg-cocoa-800 text-white" : "border-cocoa-700/30 bg-white"} ${off ? "line-through opacity-40" : ""}`;
  return (
    <div className="space-y-4">
      {colors.length > 0 && (
        <div role="radiogroup" aria-label="رنگ"><p className="mb-2 text-sm font-bold">رنگ{color ? `: ${color}` : ""}</p>
          <div className="flex flex-wrap gap-2">{colors.map((c) => { const off = !variants.some((v) => v.color === c && v.stock > 0); return (
            <button key={c} type="button" role="radio" aria-checked={color === c} disabled={off} onClick={() => pickColor(c)} className={chip(color === c, off)}>
              {DOTS[c] && <span aria-hidden className="size-4 rounded-full border border-black/20" style={{ background: DOTS[c] }} />}{c}</button>); })}</div></div>)}
      {sizes.length > 0 && (
        <div role="radiogroup" aria-label="سایز"><p className="mb-2 text-sm font-bold">سایز{size ? `: ${size}` : ""}</p>
          <div className="flex flex-wrap gap-2">{sizes.map((s) => { const off = !variants.some((v) => v.size === s && v.stock > 0); return (
            <button key={s} type="button" role="radio" aria-checked={size === s} disabled={off} onClick={() => pickSize(s)} className={chip(size === s, off)}>{s}</button>); })}</div></div>)}
      <p className="text-lg font-extrabold">{formatToman(unit + (sel?.extra ?? 0))}</p>
      {max <= 0 ? <Alert>{variants.length && !sel ? "این ترکیب رنگ و سایز موجود نیست." : "این محصول فعلاً ناموجود است."}</Alert> : (
        <div className="flex items-center gap-3">
          <label className="text-sm font-bold" htmlFor="qty">تعداد</label>
          <input id="qty" type="number" min={1} max={max} value={qty} dir="ltr" onChange={(e) => setQty(Math.max(1, Math.min(max, Number(e.target.value) || 1)))} className="w-20 rounded-xl border border-cocoa-700/25 px-3 py-2 text-center" />
          <Button onClick={add} loading={loading} className="flex-1">افزودن به سبد خرید</Button>
        </div>)}
      {error && <Alert kind="error">{error}</Alert>}
      {added && <Link href={`/store/${slug}/cart`} className="block text-sm font-bold underline">مشاهده سبد خرید</Link>}
    </div>
  );
}
