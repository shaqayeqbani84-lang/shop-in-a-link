import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import Pager from "@/components/Pager";
import { Badge, EmptyState } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali, formatToman, toFaDigits } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/order-status";
import { pageArgs, parsePage } from "@/lib/paging";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "سفارش‌ها | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { status?: string; q?: string; page?: string } }) {
  const { store } = await requireSeller();
  const status = ORDER_STATUSES.find((s) => s === searchParams.status);
  const q = (searchParams.q ?? "").trim().toUpperCase().slice(0, 12);
  const where = { storeId: store.id, ...(status ? { status } : {}), ...(q ? { code: { contains: q } } : {}) };
  const page = parsePage(searchParams.page);
  const [orders, total, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, ...pageArgs(page), include: { address: true } }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], where: { storeId: store.id }, _count: { _all: true } }),
  ]);
  const n = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const all = counts.reduce((a, c) => a + c._count._all, 0);
  const chip = (active: boolean) => `rounded-full px-4 py-2 text-xs ${active ? "bg-cocoa-800 text-white" : "bg-white shadow-soft"}`;
  return (
    <AppShell title="مدیریت سفارش‌ها" actions={<LogoutButton />}>
      <form className="mb-3 flex gap-2" role="search"><input name="q" defaultValue={q} dir="ltr" placeholder="جست‌وجوی کد سفارش (SL-…)" aria-label="جست‌وجوی کد سفارش" className="flex-1 rounded-xl border border-cocoa-700/25 bg-white px-4 py-2 text-sm" />{status && <input type="hidden" name="status" value={status} />}<button className="btn btn-primary !py-2">جست‌وجو</button></form>
      <nav aria-label="فیلتر وضعیت" className="mb-4 flex flex-wrap gap-2">
        <Link href="/dashboard/orders" className={chip(!status)}>همه ({toFaDigits(all)})</Link>
        {ORDER_STATUSES.map((s) => <Link key={s} href={`/dashboard/orders?status=${s}`} className={chip(s === status)}>{STATUS_LABEL[s]} ({toFaDigits(n(s))})</Link>)}
      </nav>
      {orders.length === 0 ? <EmptyState title="سفارشی وجود ندارد" text="وقتی مشتری سفارش ثبت کند اینجا نمایش داده می‌شود." /> : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-cream-100"><tr>{["کد", "مشتری", "مبلغ", "وضعیت", "تاریخ", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3 text-start font-bold">{h}</th>)}</tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id} className="border-t border-cocoa-700/10">
                <td dir="ltr" className="px-4 py-3 text-end font-bold">{o.code}</td><td className="px-4 py-3">{o.address.fullName}</td><td className="px-4 py-3">{formatToman(o.totalToman)}</td>
                <td className="px-4 py-3"><Badge>{STATUS_LABEL[o.status]}</Badge></td><td className="px-4 py-3">{formatJalali(o.createdAt)}</td>
                <td className="px-4 py-3"><Link href={`/dashboard/orders/${o.id}`} className="font-bold underline">جزئیات</Link></td>
              </tr>))}</tbody>
          </table>
        </div>)}
      <Pager basePath="/dashboard/orders" params={searchParams} total={total} page={page} />
    </AppShell>
  );
}
