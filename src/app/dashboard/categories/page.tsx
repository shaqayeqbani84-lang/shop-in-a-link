import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import CategoryManager from "@/components/seller/CategoryManager";
import { db } from "@/lib/db";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "دسته‌بندی‌ها | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const { store } = await requireSeller();
  const cats = await db.category.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return <AppShell title="دسته‌بندی‌ها" actions={<LogoutButton />}><CategoryManager items={cats.map((c) => ({ id: c.id, name: c.name, count: c._count.products }))} /></AppShell>;
}
