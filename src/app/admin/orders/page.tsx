import Pager from "@/components/Pager";
import { pageArgs, parsePage } from "@/lib/paging";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import DataTable from "@/components/admin/DataTable";
import { Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { formatJalali, formatToman } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/order-status";
import { requireUser } from "@/lib/session";
export const metadata = { title: "سفارش‌ها | مدیریت" };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: { status?: string; page?: string } }) {
  await requireUser(["ADMIN"]);
  const status = ORDER_STATUSES.find((s) => s === searchParams.status);
  const where = status ? { status } : {};
  const page = parsePage(searchParams.page);
  const [orders, total] = await Promise.all([db.order.findMany({ where, orderBy: { createdAt: "desc" }, ...pageArgs(page), include: { store: { select: { title: true } } } }), db.order.count({ where })]);
  const chip = (a: boolean) => `rounded-full px-4 py-2 text-xs ${a ? "bg-cocoa-800 text-white" : "bg-white shadow-soft"}`;
  return (
    <AppShell variant="admin" title="سفارش‌های پلتفرم" actions={<LogoutButton />}>
      <nav aria-label="فیلتر وضعیت" className="mb-4 flex flex-wrap gap-2"><Link href="/admin/orders" className={chip(!status)}>همه</Link>{ORDER_STATUSES.map((s) => <Link key={s} href={`/admin/orders?status=${s}`} className={chip(s === status)}>{STATUS_LABEL[s]}</Link>)}</nav>
      <DataTable headers={["کد", "فروشگاه", "مبلغ", "وضعیت", "تاریخ", ""]} rows={orders.map((o) => [<span key="c" dir="ltr" className="font-bold">{o.code}</span>, o.store.title, formatToman(o.totalToman), <Badge key="b">{STATUS_LABEL[o.status]}</Badge>, formatJalali(o.createdAt), <Link key="l" href={`/admin/orders/${o.id}`} className="font-bold underline">جزئیات</Link>])} />
      <Pager basePath="/admin/orders" params={searchParams} total={total} page={page} />
      <p className="mt-2 text-xs text-cocoa-700">فقط‌خواندنی؛ مدیریت سفارش با فروشنده است. اطلاعات مشتری عمداً نمایش داده نمی‌شود.</p>
    </AppShell>
  );
}
