"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui";
import { toFaDigits } from "@/lib/format";

type Item = [string, string];
const SELLER: Item[] = [["داشبورد", "/dashboard"], ["محصولات", "/dashboard/products"], ["دسته‌بندی‌ها", "/dashboard/categories"], ["سفارش‌ها", "/dashboard/orders"], ["گزارش‌ها", "/dashboard/reports"], ["تنظیمات پرداخت", "/dashboard/payments"], ["اشتراک", "/dashboard/subscription"], ["پشتیبانی", "/dashboard/support"], ["اعلان‌ها", "/dashboard/notifications"], ["تنظیمات فروشگاه", "/dashboard/settings"]];
const ADMIN: Item[] = [["داشبورد", "/admin"], ["کاربران", "/admin/users"], ["فروشگاه‌ها", "/admin/stores"], ["محصولات", "/admin/products"], ["سفارش‌ها", "/admin/orders"], ["اشتراک‌ها", "/admin/subscriptions"], ["تعرفه‌ها", "/admin/plans"], ["گزارش‌ها", "/admin/reports"], ["تیکت‌ها", "/admin/tickets"], ["لاگ رویدادها", "/admin/audit"]];

/** قالب پنل با سایدبار روشن (ADR-011). variant="admin" منوی مدیریت را نشان می‌دهد. */
export default function AppShell({ title, children, actions, variant = "seller" }: { title: string; children: React.ReactNode; actions?: React.ReactNode; variant?: "seller" | "admin" }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [unread, setUnread] = useState(0);
  const items = variant === "admin" ? ADMIN : SELLER;
  useEffect(() => {
    if (variant !== "seller") return;
    fetch("/api/seller/notifications").then((r) => (r.ok ? r.json() : null)).then((j) => j?.ok && setUnread(j.unread)).catch(() => {});
  }, [path, variant]);
  const nav = (
    <nav aria-label="منوی پنل" className="grid gap-1 p-4">
      {items.map(([t, href]) => {
        const active = href === "/dashboard" || href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${active ? "bg-cream-200 font-bold" : "hover:bg-cream-100"}`}>
            {t}{href === "/dashboard/notifications" && unread > 0 && <Badge>{toFaDigits(unread)}</Badge>}
          </Link>
        );
      })}
    </nav>
  );
  return (
    <div className="min-h-screen bg-cream-50 md:flex">
      <aside className="hidden w-64 shrink-0 border-e border-cocoa-700/10 bg-white md:block">
        <p dir="ltr" className="flex items-center gap-2 p-5 text-lg font-extrabold"><ShoppingBag className="size-6" aria-hidden />Shop-in-a-Link</p>{nav}
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-cocoa-700/10 bg-white px-5 py-3">
          <h1 className="text-lg font-extrabold">{title}</h1>
          <div className="flex items-center gap-2">{actions}
            <button className="grid size-11 place-items-center rounded-full border border-cocoa-700/30 md:hidden" aria-label="منو" aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button></div>
        </header>
        {open && <div className="border-b border-cocoa-700/10 bg-white md:hidden">{nav}</div>}
        <main id="main" className="mx-auto max-w-5xl p-5">{children}</main>
      </div>
    </div>
  );
}
