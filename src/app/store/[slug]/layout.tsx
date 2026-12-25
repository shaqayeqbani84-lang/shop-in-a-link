import StoreHeader from "@/components/store/StoreHeader";
import { getStore } from "@/lib/storefront";
import { themeVars } from "@/lib/theme";
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const s = await getStore(params.slug);
  return { title: `${s.title} | Shop-in-a-Link`, description: s.description ?? undefined };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: { slug: string } }) {
  const store = await getStore(params.slug);
  return (
    <div style={themeVars(store.themeColor) as React.CSSProperties} className="min-h-screen bg-cream-50">
      <StoreHeader store={store} />
      <main id="main" className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      <footer className="py-8 text-center text-xs text-cocoa-700">ساخته‌شده با <span dir="ltr">Shop-in-a-Link</span></footer>
    </div>
  );
}
