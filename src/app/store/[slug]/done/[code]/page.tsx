import Link from "next/link";
import { ButtonLink } from "@/components/ui";
export const metadata = { title: "سفارش ثبت شد" };
// عمداً به دیتابیس نگاه نمی‌کند؛ فقط کد را نشان می‌دهد تا با حدس‌زدن کد اطلاعاتی فاش نشود.
export default function Page({ params }: { params: { slug: string; code: string } }) {
  const code = /^SL-[A-Z0-9]{8}$/.test(params.code) ? params.code : null;
  return (
    <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white p-8 text-center shadow-soft">
      <h1 className="text-2xl font-extrabold">سفارش شما ثبت شد</h1>
      {code && <p>کد پیگیری: <span dir="ltr" className="block text-2xl font-extrabold tracking-wider">{code}</span></p>}
      <p className="text-sm text-cocoa-700">این کد را نگه دارید. برای پیگیری به کد و شماره موبایل ثبت‌شده نیاز دارید. فروشگاه برای نهایی‌کردن پرداخت با شما هماهنگ می‌کند.</p>
      <div className="flex flex-col gap-2"><ButtonLink href="/track">پیگیری سفارش</ButtonLink><Link href={`/store/${params.slug}`} className="text-sm underline">بازگشت به فروشگاه</Link></div>
    </div>
  );
}
