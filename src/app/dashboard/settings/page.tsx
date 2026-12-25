import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import StoreImages from "@/components/seller/StoreImages";
import StoreSettingsForm from "@/components/seller/StoreSettingsForm";
import UsernameForm from "@/components/seller/UsernameForm";
import { Card } from "@/components/ui";
import { requireSeller } from "@/lib/seller";
import { getShippingMethods } from "@/lib/shipping";
export const metadata = { title: "تنظیمات فروشگاه | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const { store } = await requireSeller();
  return (
    <AppShell title="تنظیمات فروشگاه" actions={<LogoutButton />}>
      <div className="grid max-w-4xl gap-5 lg:grid-cols-[1fr_320px]">
        <Card><StoreSettingsForm initial={{ title: store.title, description: store.description ?? "", instagram: store.instagram ?? "", telegram: store.telegram ?? "", contactPhone: store.contactPhone ?? "", contactEmail: store.contactEmail ?? "", themeColor: store.themeColor, shippingMethods: getShippingMethods(store) }} /></Card>
        <div className="space-y-5"><Card><StoreImages logoUrl={store.logoUrl} bannerUrl={store.bannerUrl} /></Card><Card><UsernameForm current={store.username} /></Card></div>
      </div>
    </AppShell>
  );
}
