import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import StoreForm from "@/components/seller/StoreForm";
import { Card } from "@/components/ui";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "تنظیمات فروشگاه | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const { store } = await requireSeller();
  return (
    <AppShell title="تنظیمات فروشگاه" actions={<LogoutButton />}>
      <Card className="max-w-lg">
        <p dir="ltr" className="mb-4 text-sm text-cocoa-700">/store/{store.username}</p>
        <StoreForm initial={{ title: store.title, description: store.description ?? "", instagram: store.instagram ?? "", telegram: store.telegram ?? "", shipping: String(store.shippingFeeToman) }} />
      </Card>
    </AppShell>
  );
}
