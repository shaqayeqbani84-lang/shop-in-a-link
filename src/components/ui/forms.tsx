import type { SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
const base = "w-full rounded-xl border border-cocoa-700/25 bg-white px-4 py-3 text-sm outline-none focus:border-clay-500";
export function Textarea({ label, id, hint, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; id: string; hint?: string }) {
  return (<div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><textarea id={id} name={id} rows={4} className={base} {...p} />{hint && <p className="mt-1 text-xs text-cocoa-700">{hint}</p>}</div>);
}
export function Select({ label, id, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; id: string }) {
  return (<div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><select id={id} name={id} className={base} {...p}>{children}</select></div>);
}
