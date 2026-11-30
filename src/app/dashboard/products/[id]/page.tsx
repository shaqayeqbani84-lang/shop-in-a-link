import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import ProductForm from "@/components/seller/ProductForm";
import { db } from "@/lib/db";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "ویرایش محصول | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { id: string } }) {
  const { store } = await requireSeller();
  // مالکیت: محصول باید متعلق به همین فروشگاه باشد؛ در غیر این صورت 404
  const p = await db.product.findFirst({ where: { id: params.id, storeId: store.id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: true } });
  if (!p) notFound();
  const categories = await db.category.findMany({ where: { storeId: store.id }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  return (
    <AppShell title="ویرایش محصول" actions={<LogoutButton />}>
      <ProductForm categories={categories} initial={{
        id: p.id, name: p.name, description: p.description, priceToman: p.priceToman, salePriceToman: p.salePriceToman, stock: p.stock, categoryId: p.categoryId, isActive: p.isActive,
        variants: p.variants.map((v) => ({ color: v.color, size: v.size, extraPriceToman: v.extraPriceToman, stock: v.stock })), images: p.images.map((i) => ({ id: i.id, url: i.url })),
      }} />
    </AppShell>
  );
}
