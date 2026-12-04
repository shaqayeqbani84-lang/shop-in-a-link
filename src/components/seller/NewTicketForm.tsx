"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { Select, Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
export default function NewTicketForm() {
  const router = useRouter(); const toast = useToast();
  const [v, setV] = useState({ subject: "", body: "", category: "GENERAL" }); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); const r = await api("POST", "/api/seller/tickets", v); setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("success", "تیکت ثبت شد."); setV({ subject: "", body: "", category: "GENERAL" }); router.refresh();
  }
  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <Field id="subject" label="موضوع" value={v.subject} onChange={(e) => setV({ ...v, subject: e.target.value })} />
      <Select id="category" label="دسته" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}><option value="GENERAL">عمومی</option><option value="PLAN">پلن و اشتراک</option><option value="PAYMENT">پرداخت</option><option value="TECH">مشکل فنی</option></Select>
      <Textarea id="body" label="توضیحات" value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} />
      {error && <Alert kind="error">{error}</Alert>}<Button type="submit" loading={busy}>ثبت تیکت</Button>
    </form>
  );
}
