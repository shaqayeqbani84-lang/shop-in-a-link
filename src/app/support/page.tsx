import PublicShell from "@/components/PublicShell";
import { ButtonLink, Card } from "@/components/ui";
export const metadata = { title: "پشتیبانی | Shop-in-a-Link" };
export default function Page() {
  return (
    <PublicShell title="پشتیبانی">
      <div className="space-y-4">
        <Card><h2 className="font-bold">فروشندگان</h2><p className="mt-1 text-sm text-cocoa-700">وارد پنل شوید و از بخش «پشتیبانی» تیکت ثبت کنید.</p><div className="mt-3"><ButtonLink href="/login">ورود به پنل</ButtonLink></div></Card>
        <Card><h2 className="font-bold">مشتریان فروشگاه‌ها</h2><p className="mt-1 text-sm text-cocoa-700">برای مشکل سفارش، ابتدا از صفحه «پیگیری سفارش» وضعیت را ببینید و سپس مستقیماً با فروشگاه (اینستاگرام یا تلگرام فروشگاه) در ارتباط باشید.</p><div className="mt-3"><ButtonLink href="/track" variant="ghost">پیگیری سفارش</ButtonLink></div></Card>
      </div>
    </PublicShell>
  );
}
