"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";

export default function ActionButton({ label, endpoint, method = "POST", body, confirmText, variant = "ghost", success = "انجام شد." }: {
  label: string; endpoint: string; method?: string; body?: object; confirmText?: string; variant?: "primary" | "ghost"; success?: string;
}) {
  const router = useRouter(); const toast = useToast(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function run() {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true); setError(""); const r = await api(method, endpoint, body); setBusy(false);
    if (!r.ok) { setError(r.error); toast("error", r.error); return; }
    toast("success", success); router.refresh();
  }
  return <span className="inline-flex flex-col gap-1"><Button variant={variant} loading={busy} onClick={run} className="!px-4 !py-2 text-xs">{label}</Button>{error && <span role="alert" className="sr-only">{error}</span>}</span>;
}
export { Alert };
