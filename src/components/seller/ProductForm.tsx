"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Alert, Button, Card, Field } from "@/components/ui";
import { Select, Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { parseMoney } from "@/lib/format";
import ImageManager from "./ImageManager";

type V = { color: string; size: string; extra: string; stock: string };
export type ProductInit = {
  id: string; name: string; description: string; priceToman: number; salePriceToman: number | null; stock: number; categoryId: string | null; isActive: boolean;
  variants: { color: string | null; size: string | null; extraPriceToman: number; stock: number }[]; images: { id: string; url: string }[];
};

export default function ProductForm({ categories, initial }: { categories: { id: string; name: string }[]; initial?: ProductInit }) {
  const router = useRouter(); const toast = useToast();
  const [name, setName] = useState(initial?.name ?? ""); const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.priceToman) : ""); const [sale, setSale] = useState(initial?.salePriceToman ? String(initial.salePriceToman) : "");
  const [stock, setStock] = useState(initial ? String(initial.stock) : "0"); const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [isActive, setActive] = useState(initial?.isActive ?? true);
  const [variants, setVariants] = useState<V[]>((initial?.variants ?? []).map((v) => ({ color: v.color ?? "", size: v.size ?? "", extra: String(v.extraPriceToman), stock: String(v.stock) })));
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const upd = (i: number, k: keyof V, val: string) => setVariants(variants.map((v, j) => (j === i ? { ...v, [k]: val } : v)));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const body = {
      name, description, priceToman: parseMoney(price), salePriceToman: sale.trim() ? parseMoney(sale) : null, stock: parseMoney(stock || "0"), categoryId: categoryId || null, isActive,
      variants: variants.map((v) => ({ color: v.color || undefined, size: v.size || undefined, extraPriceToman: parseMoney(v.extra || "0"), stock: parseMoney(v.stock || "0") })),
    };
    const r = await (initial ? api("PATCH", `/api/seller/products/${initial.id}`, body) : api("POST", "/api/seller/products", body));
    setLoading(false);
    if (!r.ok) return setError(r.error);
    if (initial) { toast("success", "محصول ذخیره شد."); router.refresh(); } else { toast("success", "محصول ساخته شد. اکنون تصاویر را اضافه کنید."); router.push(`/dashboard/products/${r.data.id}`); }
  }
  async function del() {
    if (!initial || !confirm("این محصول حذف شود؟")) return;
    const r = await api("DELETE", `/api/seller/products/${initial.id}`);
    if (!r.ok) return setError(r.error);
    toast("success", "محصول حذف شد."); router.push("/dashboard/products");
  }
  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Card className="space-y-4">
          <Field id="name" label="نام محصول" value={name} onChange={(e) => setName(e.target.value)} />
          <Textarea id="description" label="توضیحات" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="price" label="قیمت (تومان)" ltr inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
            <Field id="sale" label="قیمت با تخفیف (اختیاری)" ltr inputMode="numeric" value={sale} onChange={(e) => setSale(e.target.value)} />
            <Field id="stock" label="موجودی" ltr inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} disabled={variants.length > 0} hint={variants.length ? "موجودی از مجموع تنوع‌ها محاسبه می‌شود." : undefined} />
            <Select id="category" label="دسته‌بندی" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">بدون دسته</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isActive} onChange={(e) => setActive(e.target.checked)} className="size-5" />محصول فعال باشد (در فروشگاه نمایش داده شود)</label>
        </Card>
        <Card className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="font-bold">تنوع (رنگ / سایز)</h2>
            <Button type="button" variant="ghost" onClick={() => setVariants([...variants, { color: "", size: "", extra: "0", stock: "0" }])} disabled={variants.length >= 20}><Plus className="size-4" aria-hidden />افزودن</Button></div>
          {variants.length === 0 && <p className="text-sm text-cocoa-700">اگر محصول رنگ یا سایز ندارد، چیزی اضافه نکنید.</p>}
          {variants.map((v, i) => (
            <div key={i} className="grid grid-cols-2 items-end gap-3 sm:grid-cols-5">
              <Field id={`vc${i}`} label="رنگ" value={v.color} onChange={(e) => upd(i, "color", e.target.value)} />
              <Field id={`vs${i}`} label="سایز" value={v.size} onChange={(e) => upd(i, "size", e.target.value)} />
              <Field id={`ve${i}`} label="افزایش قیمت" ltr inputMode="numeric" value={v.extra} onChange={(e) => upd(i, "extra", e.target.value)} />
              <Field id={`vk${i}`} label="موجودی" ltr inputMode="numeric" value={v.stock} onChange={(e) => upd(i, "stock", e.target.value)} />
              <button type="button" aria-label="حذف تنوع" className="grid size-11 place-items-center text-red-700" onClick={() => setVariants(variants.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
            </div>
          ))}
        </Card>
        {error && <Alert kind="error">{error}</Alert>}
        <div className="flex gap-3"><Button type="submit" loading={loading}>{initial ? "ذخیره تغییرات" : "ساخت محصول"}</Button>
          {initial && <Button type="button" variant="ghost" onClick={del}>حذف محصول</Button>}</div>
      </form>
      {initial && <Card><ImageManager productId={initial.id} images={initial.images} /></Card>}
    </div>
  );
}
