"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
export default function PlanRequestButton({ planSlug }: { planSlug: string }) {
  const router = useRouter(); const toast = useToast(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function go() { setBusy(true); setError(""); const r = await api("POST", "/api/seller/subscription/request", { planSlug }); setBusy(false); if (!r.ok) return setError(r.error); toast("success", "درخواست شما برای پشتیبانی ثبت شد."); router.refresh(); }
  return (<div className="space-y-2"><Button variant="ghost" loading={busy} onClick={go} className="w-full">درخواست این پلن</Button>{error && <Alert kind="error">{error}</Alert>}</div>);
}
