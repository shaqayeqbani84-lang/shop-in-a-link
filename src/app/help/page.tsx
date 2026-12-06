import PublicShell from "@/components/PublicShell";
export const metadata = { title: "راهنما و سؤالات متداول | Shop-in-a-Link" };
const faq: [string, string][] = [
  ["چطور فروشگاه بسازم؟", "با شماره موبایل وارد شوید، کد تأیید را وارد کنید، نام و آدرس فروشگاه را انتخاب کنید و محصولاتتان را اضافه کنید."],
  ["مشتری چطور سفارش می‌دهد؟", "از لینک فروشگاه محصول را به سبد اضافه می‌کند، اطلاعات تحویل را وارد می‌کند و روش پرداخت را انتخاب می‌کند؛ نیازی به ثبت‌نام نیست."],
  ["پرداخت کارت‌به‌کارت چطور کار می‌کند؟", "شماره کارت شما بعد از ثبت سفارش به مشتری نشان داده می‌شود. مشتری تصویر رسید را بارگذاری می‌کند و شما آن را تأیید یا رد می‌کنید."],
  ["سفارشم را چطور پیگیری کنم؟", "در صفحه «پیگیری سفارش» کد سفارش و شماره موبایلی که هنگام خرید وارد کرده‌اید را بزنید."],
  ["پلن را چطور تغییر دهم؟", "از بخش «اشتراک» در پنل درخواست پلن بدهید؛ پشتیبانی آن را فعال می‌کند."],
];
export default function Page() {
  return (<PublicShell title="راهنما و سؤالات متداول"><div className="space-y-3">{faq.map(([q, a]) => <details key={q} className="rounded-2xl bg-white px-5 py-4 shadow-soft"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-3 text-sm leading-7 text-cocoa-700">{a}</p></details>)}</div></PublicShell>);
}
