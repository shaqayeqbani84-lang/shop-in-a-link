"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { useToast } from "@/components/toast";

export default function ReceiptUpload({ code, replace }: { code: string; replace?: boolean }) {
  const router = useRouter(); const toast = useToast(); const file = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const f = file.current?.files?.[0]; if (!f) return setError("تصویر رسید را انتخاب کنید.");
    setBusy(true);
    const fd = new FormData(); fd.append("code", code); fd.append("phone", phone); fd.append("file", f);
    try {
      const res = await fetch("/api/pay/receipt", { method: "POST", body: fd }); const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) setError(j?.error ?? "ارسال ناموفق بود."); else { toast("success", "رسید ارسال شد."); router.refresh(); }
    } catch { setError("ارتباط با سرور برقرار نشد."); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-3 text-start" noValidate>
      <Field id="rphone" label="شماره موبایل ثبت‌شده در سفارش" ltr inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <div><label htmlFor="rfile" className="mb-1 block text-sm font-bold">تصویر رسید (JPG، PNG یا WebP)</label><input id="rfile" ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" /></div>
      {error && <Alert kind="error">{error}</Alert>}
      <Button type="submit" loading={busy} className="w-full">{replace ? "ارسال رسید جدید" : "ارسال رسید"}</Button>
    </form>
  );
}
