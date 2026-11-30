import Link from "next/link";
import { Loader2, Inbox } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

export function Button({ variant = "primary", loading, className, children, disabled, ...p }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost"; loading?: boolean }) {
  return (
    <button className={cx("btn", variant === "primary" ? "btn-primary" : "btn-ghost", className)} disabled={disabled || loading} aria-busy={loading} {...p}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}
    </button>
  );
}
export const ButtonLink = ({ href, variant = "primary", children }: { href: string; variant?: "primary" | "ghost"; children: ReactNode }) => (
  <Link href={href} className={cx("btn", variant === "primary" ? "btn-primary" : "btn-ghost")}>{children}</Link>
);

export function Field({ label, hint, error, id, ltr, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; id: string; ltr?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label>
      <input id={id} name={id} dir={ltr ? "ltr" : undefined} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
        className={cx("w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-clay-500", error ? "border-red-600" : "border-cocoa-700/25")} {...p} />
      {error ? <p id={`${id}-e`} className="mt-1 text-xs text-red-700">{error}</p> : hint && <p id={`${id}-h`} className="mt-1 text-xs text-cocoa-700">{hint}</p>}
    </div>
  );
}
export function Alert({ kind = "info", children }: { kind?: "info" | "success" | "error"; children: ReactNode }) {
  const c = { info: "bg-cream-100 text-cocoa-800", success: "bg-green-50 text-green-800", error: "bg-red-50 text-red-800" }[kind];
  return <div role={kind === "error" ? "alert" : "status"} className={cx("rounded-xl px-4 py-3 text-sm", c)}>{children}</div>;
}
export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx("rounded-2xl bg-white p-5 shadow-soft", className)}>{children}</div>
);
export const Badge = ({ children }: { children: ReactNode }) => (
  <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-bold text-cocoa-800">{children}</span>
);
export const Spinner = () => <Loader2 className="size-6 animate-spin text-clay-500" aria-label="در حال بارگذاری" />;
export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden className={cx("animate-pulse rounded-xl bg-cream-200", className)} />;
export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-cocoa-700/25 bg-white/60 p-10 text-center">
      <Inbox className="mb-3 size-10 text-clay-400" aria-hidden />
      <h3 className="font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-cocoa-700">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
