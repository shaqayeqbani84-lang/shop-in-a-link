"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { Select } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { formatToman } from "@/lib/format";

type V = { id: string; label: string; extra: number; stock: number };
export default function AddToCart({ slug, productId, unit, variants, stock }: { slug: string; productId: string; unit: number; variants: V[]; stock: number }) {
  const router = useRouter(); const toast = useToast();
  const [variantId, setVariantId] = useState(variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id ?? "");
  const [qty, setQty] = useState(1); const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [added, setAdded] = useState(false);
  const v = variants.find((x) => x.id === variantId);
  const max = Math.min(variants.length ? (v?.stock ?? 0) : stock, 20);
  async function add() {
    setLoading(true); setError("");
    const r = await api("POST", `/api/store/${slug}/cart/items`, { productId, variantId: variants.length ? variantId : null, quantity: qty });
    setLoading(false);
    if (!r.ok) return setError(r.error);
    toast("success", "به سبد خرید اضافه شد."); setAdded(true); router.refresh();
  }
  return (
    <div className="space-y-4">
      {variants.length > 0 && (
        <Select id="variant" label="رنگ / سایز" value={variantId} onChange={(e) => { setVariantId(e.target.value); setQty(1); }}>
          {variants.map((x) => <option key={x.id} value={x.id} disabled={x.stock <= 0}>{x.label}{x.extra ? ` (+${formatToman(x.extra)})` : ""}{x.stock <= 0 ? " — ناموجود" : ""}</option>)}
        </Select>
      )}
      <p className="text-lg font-extrabold">{formatToman(unit + (v?.extra ?? 0))}</p>
      {max <= 0 ? <Alert>این محصول فعلاً ناموجود است.</Alert> : (
        <div className="flex items-center gap-3">
          <label className="text-sm font-bold" htmlFor="qty">تعداد</label>
          <input id="qty" type="number" min={1} max={max} value={qty} dir="ltr" onChange={(e) => setQty(Math.max(1, Math.min(max, Number(e.target.value) || 1)))} className="w-20 rounded-xl border border-cocoa-700/25 px-3 py-2 text-center" />
          <Button onClick={add} loading={loading} className="flex-1">افزودن به سبد خرید</Button>
        </div>
      )}
      {error && <Alert kind="error">{error}</Alert>}
      {added && <Link href={`/store/${slug}/cart`} className="block text-sm font-bold underline">مشاهده سبد خرید</Link>}
    </div>
  );
}
