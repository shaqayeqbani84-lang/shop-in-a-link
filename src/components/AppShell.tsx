"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui";

const items = ["داشبورد", "محصولات", "دسته‌بندی‌ها", "سفارش‌ها", "گزارش‌ها", "تنظیمات فروشگاه"];

/** قالب پنل با سایدبار روشن (تصمیم ADR-011). بخش‌ها در فازهای بعد فعال می‌شوند. */
export default function AppShell({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const nav = (
    <nav aria-label="منوی پنل" className="grid gap-1 p-4">
      {items.map((t, i) => i === 0
        ? <Link key={t} href="/dashboard" aria-current="page" className="rounded-xl bg-cream-200 px-4 py-3 text-sm font-bold">{t}</Link>
        : <span key={t} aria-disabled className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-cocoa-700/70">{t}<Badge>به‌زودی</Badge></span>)}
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
