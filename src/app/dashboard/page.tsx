import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import { Alert, Button, EmptyState } from "@/components/ui";
import { maskPhone } from "@/lib/otp";
import { requireUser } from "@/lib/session";
export const metadata = { title: "داشبورد | Shop-in-a-Link" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = await requireUser();
  return (
    <AppShell title="داشبورد فروشنده" actions={<LogoutButton />}>
      <div className="space-y-5">
        <Alert>شما با شماره <span dir="ltr">{maskPhone(user.phone)}</span> وارد شده‌اید. مدیریت فروشگاه و محصول در فاز ۳ فعال می‌شود.</Alert>
        <EmptyState title="هنوز فروشگاهی ساخته نشده" text="ساخت فروشگاه و ثبت محصول در فاز ۳ اضافه می‌شود." action={<Button disabled>ساخت فروشگاه</Button>} />
      </div>
    </AppShell>
  );
}
