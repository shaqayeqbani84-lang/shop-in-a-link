"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
export default function CartVariantSelect({ slug, itemId, variantId, options }: { slug: string; itemId: string; variantId: string; options: { id: string; label: string; stock: number }[] }) {
  const router = useRouter(); const toast = useToast(); const [busy, setBusy] = useState(false);
  async function change(id: string) { setBusy(true); const r = await api("PATCH", `/api/store/${slug}/cart/items/${itemId}`, { variantId: id }); setBusy(false); if (!r.ok) toast("error", r.error); router.refresh(); }
  return (
    <select aria-label="تغییر رنگ یا سایز" disabled={busy} value={variantId} onChange={(e) => change(e.target.value)} className="mt-1 rounded-lg border border-cocoa-700/25 bg-white px-2 py-1 text-xs">
      {options.map((o) => <option key={o.id} value={o.id} disabled={o.stock <= 0 && o.id !== variantId}>{o.label}{o.stock <= 0 ? " — ناموجود" : ""}</option>)}
    </select>
  );
}
