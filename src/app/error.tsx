"use client";
import { Button } from "@/components/ui";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center"><div>
      <h1 className="text-2xl font-extrabold">مشکلی پیش آمد</h1>
      <p className="mt-2 text-sm text-cocoa-700">لطفاً دوباره تلاش کنید. اگر ادامه داشت با پشتیبانی تماس بگیرید.</p>
      <Button className="mt-5" onClick={reset}>تلاش مجدد</Button>
    </div></main>
  );
}
