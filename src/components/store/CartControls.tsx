"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { toFaDigits } from "@/lib/format";

export default function CartControls({ slug, itemId, quantity, max }: { slug: string; itemId: string; quantity: number; max: number }) {
  const router = useRouter(); const toast = useToast(); const [busy, setBusy] = useState(false);
  async function run(p: ReturnType<typeof api>) { setBusy(true); const r = await p; setBusy(false); if (!r.ok) toast("error", r.error); router.refresh(); }
  const b = "grid size-10 place-items-center rounded-full border border-cocoa-700/25 disabled:opacity-40";
  return (
    <div className="flex items-center gap-2">
      <button className={b} aria-label="کم کردن" disabled={busy || quantity <= 1} onClick={() => run(api("PATCH", `/api/store/${slug}/cart/items/${itemId}`, { quantity: quantity - 1 }))}><Minus className="size-4" /></button>
      <span className="w-8 text-center font-bold" aria-live="polite">{toFaDigits(quantity)}</span>
      <button className={b} aria-label="زیاد کردن" disabled={busy || quantity >= Math.min(max, 20)} onClick={() => run(api("PATCH", `/api/store/${slug}/cart/items/${itemId}`, { quantity: quantity + 1 }))}><Plus className="size-4" /></button>
      <button className={`${b} text-red-700`} aria-label="حذف از سبد" disabled={busy} onClick={() => run(api("DELETE", `/api/store/${slug}/cart/items/${itemId}`))}><Trash2 className="size-4" /></button>
    </div>
  );
}
