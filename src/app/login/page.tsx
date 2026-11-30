import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
export const metadata = { title: "ورود | Shop-in-a-Link" };
export default function Page() {
  return (
    <AuthShell title="ورود به پنل" sub="شماره موبایل و رمز عبور خود را وارد کنید."
      footer={<>حساب ندارید؟ <Link href="/register" className="font-bold underline">ثبت‌نام رایگان</Link></>}>
      <AuthForm endpoint="/api/auth/login" submitLabel="ورود" fields={[
        { name: "phone", label: "شماره موبایل", ltr: true, autoComplete: "tel" },
        { name: "password", label: "رمز عبور", type: "password", ltr: true, autoComplete: "current-password" }]} />
      <p className="mt-4 text-center text-sm"><Link href="/forgot-password" className="underline">رمز عبور را فراموش کرده‌اید؟</Link></p>
    </AuthShell>
  );
}
