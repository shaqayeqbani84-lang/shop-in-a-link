"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui";
import { toFaDigits } from "@/lib/format";

const items: [string, string | null][] = [["داشبورد", "/dashboard"], ["محصولات", "/dashboard/products"], ["دسته‌بندی‌ها", "/dashboard/categories"], ["سفارش‌ها", "/dashboard/orders"], ["گزارش‌ها", null], ["تنظیمات پرداخت", "/dashboard/payments"], ["اعلان‌ها", "/dashboard/notifications"], ["تنظیمات فروشگاه", "/dashboard/settings"]];

/** قالب پنل با سایدبار روشن (تصمیم ADR-011). بخش‌ها در فازهای بعد فعال می‌شوند. */
export default function AppShell({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [unread, setUnread] = useState(0);
  useEffect(() => { fetch("/api/seller/notifications").then((r) => (r.ok ? r.json() : null)).then((j) => j?.ok && setUnread(j.unread)).catch(() => {}); }, [path]);
  const nav = (
    <nav aria-label="منوی پنل" className="grid gap-1 p-4">
      {items.map(([t, href]) => {
        if (!href) return <span key={t} aria-disabled className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-cocoa-700/70">{t}<Badge>به‌زودی</Badge></span>;
        const active = href === "/dashboard" ? path === href : path.startsWith(href);
        return <Link key={t} href={href} aria-current={active ? "page" : undefined} className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${active ? "bg-cream-200 font-bold" : "hover:bg-cream-100"}`}>{t}{href === "/dashboard/notifications" && unread > 0 && <Badge>{toFaDigits(unread)}</Badge>}</Link>;
      })}
    </nav>
  );
  return (
    <div className="min-h-screen bg-cream-50 md:flex">
      <aside className="hidden w-64 shrink-0 border-e border-cocoa-700/10 bg-white md:block">
        <p dir="ltr" className="flex items-center gap-2 p-5 text-lg font-extrabold"><ShoppingBag className="size-6" aria-hidden />Shop-in-a-Link</p>{nav}
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-cocoa-700/10 bg-white px-5 py-3">
          <h1 className="text-lg font-extrabold">{title}</h1>
          <div className="flex items-center gap-2">{actions}
          <button className="grid size-11 place-items-center rounded-full border border-cocoa-700/30 md:hidden" aria-label="منو" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button></div>
        </header>
        {open && <div className="border-b border-cocoa-700/10 bg-white md:hidden">{nav}</div>}
        <main className="mx-auto max-w-5xl p-5">{children}</main>
      </div>
    </div>
  );
}
