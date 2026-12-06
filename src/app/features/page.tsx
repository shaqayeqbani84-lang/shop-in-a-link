import PublicShell from "@/components/PublicShell";
import { ButtonLink, Card } from "@/components/ui";
export const metadata = { title: "امکانات | Shop-in-a-Link", description: "امکانات فروشگاه‌ساز برای فروشندگان اینستاگرامی و تلگرامی" };
const items: [string, string][] = [
  ["فروشگاه اختصاصی", "یک آدرس مخصوص فروشگاه شما برای قراردادن در بیو."],
  ["محصول، دسته‌بندی و تنوع", "چند تصویر، قیمت و قیمت تخفیفی، موجودی، رنگ و سایز."],
  ["سبد و ثبت سفارش مهمان", "مشتری بدون ثبت‌نام سفارش می‌دهد و با کد پیگیری و موبایل وضعیت را می‌بیند."],
  ["کارت‌به‌کارت با رسید", "شماره کارت شما به مشتری نمایش داده می‌شود و رسید را شما تأیید یا رد می‌کنید."],
  ["پرداخت آنلاین", "از طریق درگاه، در پلن‌هایی که این امکان را دارند."],
  ["مدیریت سفارش و اعلان", "تغییر وضعیت سفارش و اعلان سفارش و پرداخت جدید."],
  ["گزارش فروش", "فروش روزانه؛ و پرفروش‌ترین محصولات در پلن‌های بالاتر."],
  ["پشتیبانی", "ثبت تیکت از داخل پنل."],
];
export default function Page() {
  return (
    <PublicShell title="امکانات">
      <div className="grid gap-4 sm:grid-cols-2">{items.map(([t, d]) => <Card key={t}><h2 className="font-bold">{t}</h2><p className="mt-1 text-sm text-cocoa-700">{d}</p></Card>)}</div>
      <div className="mt-8"><ButtonLink href="/register">ساخت فروشگاه</ButtonLink></div>
    </PublicShell>
  );
}
