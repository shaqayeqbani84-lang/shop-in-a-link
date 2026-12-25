"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";

function Slot({ kind, label, url, hint, wide }: { kind: "logo" | "banner"; label: string; url: string | null; hint: string; wide?: boolean }) {
  const router = useRouter(); const toast = useToast(); const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function upload(f?: File) {
    if (!f) return; setBusy(true); setError("");
    const fd = new FormData(); fd.append("kind", kind); fd.append("file", f);
    try {
      const res = await fetch("/api/seller/store/image", { method: "POST", body: fd }); const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) setError(j?.error ?? "آپلود ناموفق بود."); else { toast("success", `${label} ذخیره شد.`); router.refresh(); }
    } catch { setError("ارتباط با سرور برقرار نشد."); }
    setBusy(false); if (input.current) input.current.value = "";
  }
  async function remove() { setBusy(true); const r = await api("DELETE", `/api/seller/store/image?kind=${kind}`); setBusy(false); if (!r.ok) return setError(r.error); toast("success", `${label} حذف شد.`); router.refresh(); }
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold">{label}</p>
      <div className={`overflow-hidden rounded-2xl bg-cream-200 ${wide ? "aspect-[3/1] w-full" : "size-24 rounded-full"}`}>{url && <img src={url} alt={label} className="size-full object-cover" />}</div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files?.[0])} />
      <div className="flex gap-2"><Button type="button" variant="ghost" loading={busy} className="!px-4 !py-2 text-xs" onClick={() => input.current?.click()}>{url ? "تغییر" : "انتخاب تصویر"}</Button>
        {url && <Button type="button" variant="ghost" disabled={busy} className="!px-4 !py-2 text-xs" onClick={remove}>حذف</Button>}</div>
      <p className="text-xs text-cocoa-700">{hint}</p>{error && <Alert kind="error">{error}</Alert>}
    </div>
  );
}
export default function StoreImages({ logoUrl, bannerUrl }: { logoUrl: string | null; bannerUrl: string | null }) {
  return (<div className="space-y-5"><Slot kind="logo" label="لوگو" url={logoUrl} hint="تصویر مربع، JPG/PNG/WebP تا ۳ مگابایت" /><Slot kind="banner" label="بنر فروشگاه" url={bannerUrl} wide hint="تصویر عریض (نسبت حدود ۳ به ۱)، تا ۳ مگابایت" /></div>);
}
