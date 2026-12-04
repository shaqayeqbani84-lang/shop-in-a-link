"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { Select } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { parseMoney } from "@/lib/format";
export default function AssignSubscriptionForm({ plans }: { plans: { slug: string; name: string }[] }) {
  const router = useRouter(); const toast = useToast();
  const [v, setV] = useState({ phone: "", planSlug: plans[0]?.slug ?? "", days: "", extend: false }); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const r = await api("POST", "/api/admin/subscriptions", { phone: v.phone, planSlug: v.planSlug, days: v.days ? parseMoney(v.days) : undefined, extend: v.extend }); setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("success", "اشتراک ثبت شد."); router.refresh();
  }
  return (
    <form onSubmit={submit} className="grid items-end gap-3 sm:grid-cols-4" noValidate>
      <Field id="aphone" label="موبایل فروشنده" ltr inputMode="numeric" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
      <Select id="aplan" label="پلن" value={v.planSlug} onChange={(e) => setV({ ...v, planSlug: e.target.value })}>{plans.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</Select>
      <Field id="adays" label="مدت (روز، اختیاری)" ltr inputMode="numeric" value={v.days} onChange={(e) => setV({ ...v, days: e.target.value })} />
      <Button type="submit" loading={busy}>ثبت اشتراک</Button>
      <label className="flex items-center gap-2 text-sm sm:col-span-4"><input type="checkbox" className="size-5" checked={v.extend} onChange={(e) => setV({ ...v, extend: e.target.checked })} />تمدید اشتراک فعلی همین پلن (به‌جای شروع از امروز)</label>
      {error && <div className="sm:col-span-4"><Alert kind="error">{error}</Alert></div>}
    </form>
  );
}
