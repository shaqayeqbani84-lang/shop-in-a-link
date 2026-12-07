import Pager from "@/components/Pager";
import { pageArgs, parsePage } from "@/lib/paging";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import { Badge, ButtonLink, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { formatToman, toFaDigits } from "@/lib/format";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "محصولات | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { page?: string } }) {
  const { store } = await requireSeller();
  const page = parsePage(searchParams.page);
  const total = await db.product.count({ where: { storeId: store.id } });
  const products = await db.product.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, ...pageArgs(page), include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, category: true } });
  return (
    <AppShell title="مدیریت محصولات" actions={<><ButtonLink href="/dashboard/products/new">افزودن محصول</ButtonLink><LogoutButton /></>}>
      {products.length === 0 ? (
        <EmptyState title="هنوز محصولی ثبت نکرده‌اید" text="اولین محصول خود را اضافه کنید." action={<ButtonLink href="/dashboard/products/new">افزودن محصول</ButtonLink>} />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-cream-100 text-start"><tr>{["محصول", "قیمت", "موجودی", "وضعیت", ""].map((h, i) => <th key={i} className="px-4 py-3 text-start font-bold">{h}</th>)}</tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-cocoa-700/10">
                  <td className="flex items-center gap-3 px-4 py-3">
                    {p.images[0] ? <img src={p.images[0].url} alt="" className="size-10 rounded-lg object-cover" /> : <span className="size-10 rounded-lg bg-cream-200" />}
                    <span>{p.name}{p.category && <span className="block text-xs text-cocoa-700">{p.category.name}</span>}</span>
                  </td>
                  <td className="px-4 py-3">{formatToman(p.salePriceToman ?? p.priceToman)}</td>
                  <td className="px-4 py-3">{toFaDigits(p.stock)}</td>
                  <td className="px-4 py-3"><Badge>{p.isActive ? "فعال" : "غیرفعال"}</Badge></td>
                  <td className="px-4 py-3"><Link href={`/dashboard/products/${p.id}`} className="font-bold underline">ویرایش</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager basePath="/dashboard/products" params={searchParams} total={total} page={page} />
    </AppShell>
  );
}
