import Pager from "@/components/Pager";
import { pageArgs, parsePage } from "@/lib/paging";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import ActionButton from "@/components/admin/ActionButton";
import DataTable from "@/components/admin/DataTable";
import { Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { formatToman } from "@/lib/format";
import { requireUser } from "@/lib/session";
export const metadata = { title: "محصولات | مدیریت" };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await requireUser(["ADMIN"]);
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const where = q ? { name: { contains: q, mode: "insensitive" as const } } : {};
  const page = parsePage(searchParams.page);
  const [items, total] = await Promise.all([db.product.findMany({ where, orderBy: { createdAt: "desc" }, ...pageArgs(page), include: { store: { select: { title: true } } } }), db.product.count({ where })]);
  return (
    <AppShell variant="admin" title="مدیریت محصولات" actions={<LogoutButton />}>
      <form className="mb-4 flex gap-2" role="search"><input name="q" defaultValue={q} placeholder="جست‌وجوی نام محصول" aria-label="جست‌وجو" className="flex-1 rounded-xl border border-cocoa-700/25 bg-white px-4 py-2 text-sm" /><button className="btn btn-primary !py-2">جست‌وجو</button></form>
      <DataTable headers={["محصول", "فروشگاه", "قیمت", "وضعیت", ""]}
        rows={items.map((p) => [p.name, p.store.title, formatToman(p.salePriceToman ?? p.priceToman), <Badge key="b">{p.isActive ? "فعال" : "غیرفعال"}</Badge>,
          <ActionButton key="a" label={p.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"} endpoint="/api/admin/toggle" body={{ entity: "product", id: p.id, isActive: !p.isActive }} />])} />
      <Pager basePath="/admin/products" params={searchParams} total={total} page={page} />
    </AppShell>
  );
}
