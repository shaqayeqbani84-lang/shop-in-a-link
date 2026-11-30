import Link from "next/link";
export default function NotFound() {
  return (<main className="grid min-h-screen place-items-center p-6 text-center"><div>
    <h1 className="text-3xl font-extrabold text-brand-900">صفحه پیدا نشد</h1>
    <p className="mt-3 text-ink-700">آدرس را بررسی کنید یا به صفحه اصلی برگردید.</p>
    <Link href="/" className="btn btn-primary mt-6">بازگشت به خانه</Link></div></main>);
}
