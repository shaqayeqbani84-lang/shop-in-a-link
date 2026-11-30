"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
export default function MobileMenu({ items }: { items: string[][] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button aria-label={open ? "بستن منو" : "باز کردن منو"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full border border-cocoa-700/30 bg-white">
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <nav id="mobile-nav" aria-label="منوی موبایل" className="absolute inset-x-4 top-[72px] z-40 grid gap-1 rounded-2xl bg-white p-3 shadow-soft">
          {items.map(([t, h]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-sm font-medium hover:bg-cream-100">{t}</Link>)}
        </nav>
      )}
    </div>
  );
}
