"use client";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";

export default function NewsletterForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg({ ok: false, text: "ایمیل واردشده معتبر نیست." });
    // TODO مرحله بعد: ارسال به /api/newsletter و ذخیره در دیتابیس
    setMsg({ ok: true, text: "ایمیل شما بررسی شد؛ ثبت نهایی در مرحله بعد فعال می‌شود." });
  }
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="flex items-center rounded-full bg-cream-50 p-1">
        <input name="email" type="email" dir="ltr" placeholder="ایمیل شما" aria-label="ایمیل" className="min-w-0 flex-1 bg-transparent px-4 text-sm text-cocoa-900 outline-none" />
        <button type="submit" aria-label="ثبت ایمیل" className="grid size-9 place-items-center rounded-full bg-cocoa-900 text-white"><ArrowLeft className="size-4" /></button>
      </div>
      {msg && <p role="status" className={`mt-2 text-xs ${msg.ok ? "text-cream-200" : "text-red-300"}`}>{msg.text}</p>}
    </form>
  );
}
