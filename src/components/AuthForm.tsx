"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export type Field = { name: string; label: string; type?: string; ltr?: boolean; hint?: string; autoComplete?: string };
type Msg = { ok: boolean; text: string };

export default function AuthForm({ endpoint, fields, submitLabel, hidden }: {
  endpoint: string; fields: Field[]; submitLabel: string; hidden?: Record<string, string>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<Msg | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setMsg(null);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, ...hidden }) });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) setMsg({ ok: false, text: j?.error ?? "خطایی رخ داد. دوباره تلاش کنید." });
      else if (j.redirect && !j.message) { router.push(j.redirect); router.refresh(); }
      else { setMsg({ ok: true, text: j.message ?? "انجام شد." }); if (j.redirect) setTimeout(() => router.push(j.redirect), 1200); }
    } catch { setMsg({ ok: false, text: "ارتباط با سرور برقرار نشد." }); }
    finally { setLoading(false); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="mb-1 block text-sm font-bold">{f.label}</label>
          <input id={f.name} name={f.name} type={f.type ?? "text"} dir={f.ltr ? "ltr" : undefined} autoComplete={f.autoComplete}
            className="w-full rounded-xl border border-cocoa-700/25 bg-white px-4 py-3 text-sm outline-none focus:border-clay-500" required />
          {f.hint && <p className="mt-1 text-xs text-cocoa-700">{f.hint}</p>}
        </div>
      ))}
      <button type="submit" disabled={loading} className="btn btn-primary w-full">{loading ? "لطفاً صبر کنید…" : submitLabel}</button>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
    </form>
  );
}
