"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Pencil, Check } from "lucide-react";
import { Alert, Button, Card, EmptyState, Field } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { toFaDigits } from "@/lib/format";

export default function CategoryManager({ items }: { items: { id: string; name: string; count: number }[] }) {
  const router = useRouter(); const toast = useToast();
  const [name, setName] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const [editId, setEditId] = useState<string | null>(null); const [editName, setEditName] = useState("");
  async function run(p: Promise<Awaited<ReturnType<typeof api>>>, okMsg: string) {
    setBusy(true); setError(""); const r = await p; setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("success", okMsg); setEditId(null); router.refresh(); return true;
  }
  return (
    <div className="space-y-5">
      <Card>
        <form className="flex items-end gap-3" noValidate onSubmit={async (e) => { e.preventDefault(); if (await run(api("POST", "/api/seller/categories", { name }), "دسته‌بندی اضافه شد.")) setName(""); }}>
          <div className="flex-1"><Field id="cat" label="دسته‌بندی جدید" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <Button type="submit" loading={busy}>افزودن</Button>
        </form>
      </Card>
      {error && <Alert kind="error">{error}</Alert>}
      {items.length === 0 ? <EmptyState title="هنوز دسته‌بندی‌ای ندارید" text="دسته‌بندی‌ها به مشتری کمک می‌کنند محصولات را راحت‌تر پیدا کند." /> : (
        <ul className="space-y-2">
          {items.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3 shadow-soft">
              {editId === c.id ? (
                <input aria-label="نام دسته" className="flex-1 rounded-xl border border-cocoa-700/25 px-3 py-2 text-sm" value={editName} onChange={(e) => setEditName(e.target.value)} />
              ) : <span className="font-medium">{c.name} <span className="text-xs text-cocoa-700">({toFaDigits(c.count)} محصول)</span></span>}
              <span className="flex gap-1">
                {editId === c.id
                  ? <button aria-label="ذخیره" className="grid size-10 place-items-center" onClick={() => run(api("PATCH", `/api/seller/categories/${c.id}`, { name: editName }), "نام دسته ذخیره شد.")}><Check className="size-4" /></button>
                  : <button aria-label="ویرایش" className="grid size-10 place-items-center" onClick={() => { setEditId(c.id); setEditName(c.name); }}><Pencil className="size-4" /></button>}
                <button aria-label="حذف" className="grid size-10 place-items-center text-red-700" onClick={() => confirm("این دسته حذف شود؟ محصولات آن بدون دسته می‌مانند.") && run(api("DELETE", `/api/seller/categories/${c.id}`), "دسته‌بندی حذف شد.")}><Trash2 className="size-4" /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
