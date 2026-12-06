import Link from "next/link";
import { ShoppingBag } from "lucide-react";
export default function AuthShell({ title, sub, children, footer }: { title: string; sub?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main id="main" className="grid min-h-screen place-items-center bg-gradient-to-b from-cream-100 to-cream-50 p-5">
      <div className="w-full max-w-md">
        <Link href="/" dir="ltr" className="mb-6 flex items-center justify-center gap-2 text-2xl font-extrabold text-cocoa-900"><ShoppingBag className="size-7" aria-hidden />Shop-in-a-Link</Link>
        <section className="rounded-3xl bg-white p-7 shadow-soft">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {sub && <p className="mb-6 mt-1 text-sm text-cocoa-700">{sub}</p>}
          {children}
        </section>
        {footer && <p className="mt-5 text-center text-sm text-cocoa-700">{footer}</p>}
      </div>
    </main>
  );
}
