"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
export default function UsernameForm({ current }: { current: string }) {
  const router = useRouter(); const toast = useToast(); const [u, setU] = useState(current); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (u === current) return;
    if (!confirm("با تغییر آدرس، لینک قبلی فروشگاه از کار می‌افتد (باید لینک جدید را در بیو بگذارید). ادامه می‌دهید؟")) return;
    setBusy(true); setError(""); const r = await api("PATCH", "/api/seller/store/username", { username: u }); setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("success", "آدرس فروشگاه تغییر کرد."); router.refresh();
  }
  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <Field id="username" label="آدرس اختصاصی فروشگاه" ltr value={u} onChange={(e) => setU(e.target.value)} hint="فقط حروف انگلیسی کوچک، عدد و خط‌تیره؛ هر ۳۰ روز یک‌بار قابل تغییر" />
      <p dir="ltr" className="text-xs text-cocoa-700">/store/{u || "…"}</p>
      {error && <Alert kind="error">{error}</Alert>}<Button type="submit" variant="ghost" loading={busy} disabled={u === current}>تغییر آدرس</Button>
    </form>
  );
}
