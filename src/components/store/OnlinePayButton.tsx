"use client";
import { useState } from "react";
import { Alert, Button } from "@/components/ui";
import { api } from "@/lib/client";
export default function OnlinePayButton({ code }: { code: string }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function pay() {
    setBusy(true); setError(""); const r = await api("POST", "/api/pay/online/start", { code });
    if (!r.ok) { setBusy(false); return setError(r.error); }
    window.location.assign(r.data.url);
  }
  return (<div className="space-y-2"><Button loading={busy} onClick={pay} className="w-full">پرداخت آنلاین</Button>{error && <Alert kind="error">{error}</Alert>}</div>);
}
