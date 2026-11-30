import AppShell from "@/components/AppShell";
import { Alert, EmptyState, Button } from "@/components/ui";
export const metadata = { title: "داشبورد | Shop-in-a-Link" };
// پیش‌نمایش قالب پنل: هنوز داده یا احراز هویتی ندارد (فاز ۲ و ۳).
export default function Page() {
  return (
    <AppShell title="داشبورد فروشنده">
      <div className="space-y-5">
        <Alert>این صفحه نمونه قالب پنل است. ورود و داده‌ها در فازهای بعد فعال می‌شوند.</Alert>
        <EmptyState title="هنوز محصولی ثبت نشده" text="پس از فعال‌شدن مدیریت محصول (فاز ۳) از اینجا محصول اضافه می‌کنید." action={<Button disabled>افزودن محصول</Button>} />
      </div>
    </AppShell>
  );
}
