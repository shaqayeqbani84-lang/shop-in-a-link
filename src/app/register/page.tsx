import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
export const metadata = { title: "ثبت‌نام | Shop-in-a-Link" };
export default function Page() {
  return (
    <AuthShell title="ساخت فروشگاه رایگان" sub="در چند ثانیه حساب بسازید."
      footer={<>قبلاً ثبت‌نام کرده‌اید؟ <Link href="/login" className="font-bold underline">ورود</Link></>}>
      <AuthForm endpoint="/api/auth/register" submitLabel="ساخت فروشگاه" fields={[
        { name: "name", label: "نام و نام خانوادگی", autoComplete: "name" },
        { name: "phone", label: "شماره موبایل", ltr: true, autoComplete: "tel" },
        { name: "password", label: "رمز عبور", type: "password", ltr: true, hint: "حداقل ۸ کاراکتر شامل حرف انگلیسی و عدد", autoComplete: "new-password" },
        { name: "storeTitle", label: "نام فروشگاه" },
        { name: "username", label: "نام کاربری فروشگاه", ltr: true, hint: "آدرس فروشگاه: /store/نام-کاربری (حروف انگلیسی کوچک)" }]} />
      <p className="mt-4 text-xs text-cocoa-700">با ثبت‌نام، <Link href="/terms" className="underline">قوانین و حریم خصوصی</Link> را می‌پذیرید.</p>
    </AuthShell>
  );
}
