"use client";
import { useState } from "react";
import { Alert, Button } from "@/components/ui";
import { api } from "@/lib/client";
export default function SandboxPay({ authority }: { authority: string }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function go(result: "ok" | "cancel") {
    setBusy(true); const r = await api("POST", "/api/pay/sandbox", { authority, result });
    if (!r.ok) { setBusy(false); return setError(r.error); }
    const url = r.data.url;
    if (typeof url !== "string" || !url) { setBusy(false); return setError("نشانی پرداخت دریافت نشد."); }
    window.location.assign(url);
  }
  return (<div className="space-y-3"><div className="flex gap-3"><Button className="flex-1" loading={busy} onClick={() => go("ok")}>پرداخت موفق (آزمایشی)</Button><Button variant="ghost" className="flex-1" disabled={busy} onClick={() => go("cancel")}>انصراف</Button></div>{error && <Alert kind="error">{error}</Alert>}</div>);
}
