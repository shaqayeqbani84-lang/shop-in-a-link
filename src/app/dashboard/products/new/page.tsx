import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import ProductForm from "@/components/seller/ProductForm";
import { db } from "@/lib/db";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "افزودن محصول | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const { store } = await requireSeller();
  const categories = await db.category.findMany({ where: { storeId: store.id }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  return <AppShell title="افزودن محصول" actions={<LogoutButton />}><ProductForm categories={categories} /></AppShell>;
}
