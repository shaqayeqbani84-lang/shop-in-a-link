import Link from "next/link";
import type { Prisma } from "@prisma/client";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import Pager from "@/components/Pager";
import { Badge, Button, ButtonLink, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { formatToman, toFaDigits } from "@/lib/format";
import { pageArgs, parsePage } from "@/lib/paging";
import { variantLabel } from "@/lib/pricing";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "محصولات | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { q?: string; category?: string; status?: string; page?: string } }) {
  const { store } = await requireSeller();
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const st = ["active", "inactive", "out"].includes(searchParams.status ?? "") ? searchParams.status : "";
  const where: Prisma.ProductWhereInput = {
    storeId: store.id,
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    ...(searchParams.category ? { categoryId: searchParams.category } : {}),
    ...(st === "active" ? { isActive: true } : st === "inactive" ? { isActive: false } : st === "out" ? { stock: { lte: 0 } } : {}),
  };
  const page = parsePage(searchParams.page);
  const [products, total, cats] = await Promise.all([
    db.product.findMany({ where, orderBy: { createdAt: "desc" }, ...pageArgs(page), include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, category: true, variants: true } }),
    db.product.count({ where }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" } }),
  ]);
  const inp = "rounded-xl border border-cocoa-700/25 bg-white px-3 py-2 text-sm";
  return (
    <AppShell title="مدیریت محصولات" actions={<ButtonLink href="/dashboard/products/new">افزودن محصول</ButtonLink>}>
      <form method="get" role="search" className="mb-4 flex flex-wrap items-end gap-3">
        <input name="q" defaultValue={q} placeholder="جست‌وجوی نام محصول" aria-label="جست‌وجو" className={`${inp} min-w-[160px] flex-1`} />
        <select name="category" defaultValue={searchParams.category ?? ""} aria-label="دسته‌بندی" className={inp}><option value="">همه دسته‌ها</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="status" defaultValue={st} aria-label="وضعیت" className={inp}><option value="">همه وضعیت‌ها</option><option value="active">فعال</option><option value="inactive">غیرفعال</option><option value="out">ناموجود</option></select>
        <Button type="submit" className="!py-2">اعمال</Button>
      </form>
      {total === 0 && !q && !st && !searchParams.category ? (
        <EmptyState title="هنوز محصولی ثبت نکرده‌اید" text="اولین محصول خود را اضافه کنید." action={<ButtonLink href="/dashboard/products/new">افزودن محصول</ButtonLink>} />
      ) : products.length === 0 ? <EmptyState title="محصولی با این فیلتر پیدا نشد" /> : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-cream-100"><tr>{["محصول", "دسته", "قیمت", "موجودی", "رنگ / سایز", "وضعیت", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3 text-start font-bold">{h}</th>)}</tr></thead>
            <tbody>{products.map((p) => {
              const vs = p.variants.map(variantLabel).filter(Boolean);
              return (
                <tr key={p.id} className="border-t border-cocoa-700/10">
                  <td className="px-4 py-3"><span className="flex items-center gap-3">{p.images[0] ? <img src={p.images[0].url} alt="" className="size-12 rounded-lg object-cover" /> : <span className="size-12 rounded-lg bg-cream-200" />}<span className="font-medium">{p.name}</span></span></td>
                  <td className="px-4 py-3">{p.category?.name ?? "—"}</td>
                  <td className="px-4 py-3">{p.salePriceToman != null ? <><b>{formatToman(p.salePriceToman)}</b> <del className="text-xs text-cocoa-700/70">{formatToman(p.priceToman)}</del></> : formatToman(p.priceToman)}</td>
                  <td className="px-4 py-3">{p.stock <= 0 ? <span className="text-red-700">ناموجود</span> : toFaDigits(p.stock)}</td>
                  <td className="px-4 py-3 text-xs">{vs.length ? `${toFaDigits(vs.length)} تنوع: ${vs.slice(0, 3).join("، ")}${vs.length > 3 ? "…" : ""}` : "—"}</td>
                  <td className="px-4 py-3"><Badge>{p.isActive ? "فعال" : "غیرفعال"}</Badge></td>
                  <td className="px-4 py-3"><Link href={`/dashboard/products/${p.id}`} className="font-bold underline">ویرایش</Link></td>
                </tr>);
            })}</tbody>
          </table>
        </div>)}
      <Pager basePath="/dashboard/products" params={searchParams} total={total} page={page} />
    </AppShell>
  );
}
