"use client";
import { useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { useToast } from "@/components/toast";
import { otpRequestSchema, otpVerifySchema, firstError } from "@/lib/validators";

/** رابط ورود/ثبت‌نام با کد یکبارمصرف. منطق سرور در /api/auth/otp. */
export default function OtpForm({ submitLabel }: { submitLabel: string }) {
  const toast = useToast();
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [debugCode, setDebugCode] = useState("");
  const [debugOff, setDebugOff] = useState(false);

  async function post(url: string, body: object) {
    setLoading(true); setError("");
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) { setError(j?.error ?? `خطای سرور (${res.status}). جزئیات در پنجره‌ی cmd که npm run dev را اجرا کرده چاپ شده است.`); return null; }
      return j;
    } catch { setError("ارتباط با سرور برقرار نشد."); return null; }
    finally { setLoading(false); }
  }
  async function onPhone(e: React.FormEvent) {
    e.preventDefault();
    const v = otpRequestSchema.safeParse({ phone });
    if (!v.success) return setError(firstError(v.error));
    const j = await post("/api/auth/otp/request", v.data);
    if (j) { setDebugCode(j.debugCode ?? ""); setDebugOff(!!j.debugOff); if (j.debugCode) setCode(j.debugCode); setStep("code"); toast("success", "کد تأیید ارسال شد."); }
  }
  async function onCode(e: React.FormEvent) {
    e.preventDefault();
    const v = otpVerifySchema.safeParse({ phone, code });
    if (!v.success) return setError(firstError(v.error));
    const j = await post("/api/auth/otp/verify", v.data);
    if (j?.redirect) window.location.assign(j.redirect);
  }
  return step === "phone" ? (
    <form onSubmit={onPhone} className="space-y-4" noValidate>
      <Field id="phone" label="شماره موبایل" ltr inputMode="numeric" autoComplete="tel" placeholder="09xxxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
      {error && <Alert kind="error">{error}</Alert>}
      <Button type="submit" loading={loading} className="w-full">ارسال کد تأیید</Button>
    </form>
  ) : (
    <form onSubmit={onCode} className="space-y-4" noValidate>
      {debugCode && (
        <div role="status" className="fixed inset-x-4 top-4 z-50 mx-auto max-w-sm shadow-soft rounded-2xl border-2 border-dashed border-clay-500 bg-cream-100 p-4 text-center">
          <p className="text-xs text-cocoa-700">کد ورود آزمایشی (پیامکی ارسال نشده)</p>
          <p dir="ltr" className="mt-1 text-3xl font-extrabold tracking-[0.3em]">{debugCode}</p>
          <p className="mt-1 text-xs text-cocoa-700">کد در کادر زیر خودکار پر شد؛ دکمه‌ی تأیید را بزنید.</p>
          <button type="button" className="mt-2 text-xs underline" onClick={() => setDebugCode("")}>بستن</button>
        </div>
      )}
      {debugOff && <Alert>نمایش کد آزمایشی خاموش است. در فایل .env مقدار OTP_DEBUG_SHOW_CODE را «true» کنید و سرور را دوباره اجرا کنید.</Alert>}
      <Field id="code" label="کد تأیید" ltr inputMode="numeric" autoComplete="one-time-code" hint="کد ۶ رقمی ارسال‌شده به موبایل شما" value={code} onChange={(e) => setCode(e.target.value)} />
      {error && <Alert kind="error">{error}</Alert>}
      <Button type="submit" loading={loading} className="w-full">{submitLabel}</Button>
      <Button type="button" variant="ghost" className="w-full" onClick={() => { setStep("phone"); setCode(""); setError(""); }}>ویرایش شماره</Button>
    </form>
  );
}
