"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
export default function TicketReply({ endpoint }: { endpoint: string }) {
  const router = useRouter(); const toast = useToast(); const [body, setBody] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); const r = await api("POST", endpoint, { body }); setBusy(false);
    if (!r.ok) return setError(r.error);
    setBody(""); toast("success", "پیام ارسال شد."); router.refresh();
  }
  return (<form onSubmit={submit} className="space-y-3" noValidate><Textarea id="reply" label="پاسخ" value={body} onChange={(e) => setBody(e.target.value)} />{error && <Alert kind="error">{error}</Alert>}<Button type="submit" loading={busy}>ارسال</Button></form>);
}
