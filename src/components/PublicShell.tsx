import Link from "next/link";
import { ShoppingBag } from "lucide-react";
const nav: [string, string][] = [["امکانات", "/features"], ["تعرفه‌ها", "/pricing"], ["راهنما", "/help"], ["پشتیبانی", "/support"]];
export default function PublicShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-100 to-cream-50">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link href="/" dir="ltr" className="flex items-center gap-2 text-xl font-extrabold text-cocoa-900"><ShoppingBag className="size-6" aria-hidden />Shop-in-a-Link</Link>
        <nav aria-label="منوی اصلی" className="flex flex-wrap items-center gap-5 text-sm font-medium">{nav.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/login" className="btn btn-primary !px-4 !py-2">ورود</Link></nav>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-5 py-10"><h1 className="mb-6 text-3xl font-extrabold">{title}</h1>{children}</main>
      <footer className="mx-auto flex max-w-5xl flex-wrap justify-between gap-3 px-5 py-8 text-xs text-cocoa-700"><span>© <span dir="ltr">Shop-in-a-Link</span></span><span className="flex gap-4"><Link href="/terms">قوانین و مقررات</Link><Link href="/privacy">حریم خصوصی</Link></span></footer>
    </div>
  );
}
