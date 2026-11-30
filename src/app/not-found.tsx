import { ButtonLink } from "@/components/ui";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center"><div>
      <h1 className="text-3xl font-extrabold">صفحه پیدا نشد</h1>
      <p className="mt-3 text-cocoa-700">آدرس را بررسی کنید یا به صفحه اصلی برگردید.</p>
      <div className="mt-6"><ButtonLink href="/">بازگشت به خانه</ButtonLink></div>
    </div></main>
  );
}
