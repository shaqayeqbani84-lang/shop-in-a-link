"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";

export default function OrderStatusActions({ orderId, options }: { orderId: string; options: { status: string; label: string }[] }) {
  const router = useRouter(); const toast = useToast(); const [busy, setBusy] = useState(""); const [error, setError] = useState("");
  if (!options.length) return <p className="text-sm text-cocoa-700">این سفارش در وضعیت نهایی است.</p>;
  async function go(status: string, label: string) {
    if (status === "CANCELLED" && !confirm("سفارش لغو و موجودی محصولات برگردانده شود؟")) return;
    setBusy(status); setError("");
    const r = await api("PATCH", `/api/seller/orders/${orderId}`, { status }); setBusy("");
    if (!r.ok) return setError(r.error);
    toast("success", `وضعیت: ${label}`); router.refresh();
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{options.map((o) => <Button key={o.status} variant={o.status === "CANCELLED" ? "ghost" : "primary"} loading={busy === o.status} disabled={!!busy} onClick={() => go(o.status, o.label)}>{o.label}</Button>)}</div>
      {error && <Alert kind="error">{error}</Alert>}
    </div>
  );
}
