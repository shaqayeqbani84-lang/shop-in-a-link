import Link from "next/link";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import Pager from "@/components/Pager";
import ActionButton from "@/components/admin/ActionButton";
import DataTable from "@/components/admin/DataTable";
import { Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { toFaDigits } from "@/lib/format";
import { pageArgs, parsePage } from "@/lib/paging";
import { requireUser } from "@/lib/session";
export const metadata = { title: "فروشگاه‌ها | مدیریت" };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: { page?: string } }) {
  await requireUser(["ADMIN"]);
  const page = parsePage(searchParams.page);
  const total = await db.store.count();
  const stores = await db.store.findMany({ orderBy: { createdAt: "desc" }, ...pageArgs(page), include: { owner: { select: { phone: true } }, _count: { select: { products: true, orders: true } } } });
  return (
    <AppShell variant="admin" title="مدیریت فروشگاه‌ها" actions={<LogoutButton />}>
      <DataTable headers={["فروشگاه", "مالک", "محصولات", "سفارش‌ها", "وضعیت", "نمایش در صفحه اصلی", ""]}
        rows={stores.map((s) => [<Link key="n" href={`/store/${s.username}`} className="font-bold underline">{s.title}</Link>, <span key="p" dir="ltr">{s.owner.phone}</span>, toFaDigits(s._count.products), toFaDigits(s._count.orders), <Badge key="b">{s.isActive ? "فعال" : "تعلیق"}</Badge>,
          <ActionButton key="f" label={s.featured ? "حذف از صفحه اصلی" : "نمایش در صفحه اصلی"} endpoint="/api/admin/toggle" body={{ entity: "storeFeatured", id: s.id, isActive: !s.featured }} />,
          <ActionButton key="a" label={s.isActive ? "تعلیق" : "فعال‌سازی"} endpoint="/api/admin/toggle" body={{ entity: "store", id: s.id, isActive: !s.isActive }} confirmText={s.isActive ? "ویترین این فروشگاه غیرقابل‌دسترس شود؟" : undefined} />])} />
      <Pager basePath="/admin/stores" params={searchParams} total={total} page={page} />
      <p className="mt-2 text-xs text-cocoa-700">فروشگاه‌های «نمایش در صفحه اصلی» (حداکثر ۳ عدد قدیمی‌ترین) به‌عنوان نمونه فروشگاه در صفحه اول عمومی دیده می‌شوند؛ فقط فروشگاه‌هایی را انتخاب کنید که صاحبشان موافق است.</p>
    </AppShell>
  );
}
