"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";

export default function ImageManager({ productId, images }: { productId: string; images: { id: string; url: string }[] }) {
  const router = useRouter(); const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setError("");
    for (const f of Array.from(files)) {
      const fd = new FormData(); fd.append("file", f);
      try {
        const res = await fetch(`/api/seller/products/${productId}/images`, { method: "POST", body: fd });
        const j = await res.json().catch(() => null);
        if (!res.ok || !j?.ok) { setError(j?.error ?? "آپلود ناموفق بود."); break; }
      } catch { setError("ارتباط با سرور برقرار نشد."); break; }
    }
    setBusy(false); if (input.current) input.current.value = ""; router.refresh();
  }
  async function remove(id: string) {
    const r = await api("DELETE", `/api/seller/products/${productId}/images/${id}`);
    if (!r.ok) return setError(r.error);
    toast("success", "تصویر حذف شد."); router.refresh();
  }
  return (
    <div className="space-y-3">
      <h2 className="font-bold">تصاویر محصول</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((i) => (
          <div key={i.id} className="relative overflow-hidden rounded-xl bg-cream-200">
            <img src={i.url} alt="تصویر محصول" className="aspect-square w-full object-cover" />
            <button aria-label="حذف تصویر" onClick={() => remove(i.id)} className="absolute end-2 top-2 grid size-9 place-items-center rounded-full bg-white/90 text-red-700"><Trash2 className="size-4" /></button>
          </div>
        ))}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
      <Button type="button" variant="ghost" loading={busy} onClick={() => input.current?.click()}>انتخاب تصویر</Button>
      <p className="text-xs text-cocoa-700">JPG، PNG یا WebP؛ حداکثر ۳ مگابایت؛ تا ۸ تصویر.</p>
      {error && <Alert kind="error">{error}</Alert>}
    </div>
  );
}
