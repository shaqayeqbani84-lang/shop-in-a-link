"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";

export default function PaymentSettingsForm({ initial }: { initial: { acceptCard: boolean; acceptOnline: boolean; cardNumber: string; cardHolder: string } }) {
  const router = useRouter(); const toast = useToast(); const [v, setV] = useState(initial); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const r = await api("PATCH", "/api/seller/payments-settings", v); setLoading(false);
    if (!r.ok) return setError(r.error);
    toast("success", "تنظیمات پرداخت ذخیره شد."); router.refresh();
  }
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v.acceptCard} onChange={(e) => setV({ ...v, acceptCard: e.target.checked })} />پرداخت کارت‌به‌کارت فعال باشد</label>
      <Field id="cardNumber" label="شماره کارت" ltr inputMode="numeric" value={v.cardNumber} onChange={(e) => setV({ ...v, cardNumber: e.target.value })} hint="این شماره به مشتری نمایش داده می‌شود" />
      <Field id="cardHolder" label="نام صاحب حساب" value={v.cardHolder} onChange={(e) => setV({ ...v, cardHolder: e.target.value })} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v.acceptOnline} onChange={(e) => setV({ ...v, acceptOnline: e.target.checked })} />پرداخت آنلاین (درگاه) فعال باشد</label>
      {error && <Alert kind="error">{error}</Alert>}
      <Button type="submit" loading={loading}>ذخیره</Button>
    </form>
  );
}
