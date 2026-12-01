"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";

export default function PaymentActions({ paymentId }: { paymentId: string }) {
  const router = useRouter(); const toast = useToast(); const [reason, setReason] = useState(""); const [busy, setBusy] = useState(""); const [error, setError] = useState("");
  async function go(action: "approve" | "reject") {
    if (action === "approve" && !confirm("پرداخت تأیید شود؟")) return;
    setBusy(action); setError(""); const r = await api("PATCH", `/api/seller/payments/${paymentId}`, { action, reason: reason || undefined }); setBusy("");
    if (!r.ok) return setError(r.error);
    toast("success", action === "approve" ? "پرداخت تأیید شد." : "پرداخت رد شد."); router.refresh();
  }
  return (
    <div className="space-y-3">
      <Field id="reason" label="دلیل رد (اختیاری)" value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex gap-2"><Button loading={busy === "approve"} disabled={!!busy} onClick={() => go("approve")}>تأیید پرداخت</Button><Button variant="ghost" loading={busy === "reject"} disabled={!!busy} onClick={() => go("reject")}>رد پرداخت</Button></div>
      {error && <Alert kind="error">{error}</Alert>}
    </div>
  );
}
