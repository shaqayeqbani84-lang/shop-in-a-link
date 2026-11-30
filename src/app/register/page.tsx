import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import OtpForm from "@/components/OtpForm";
export const metadata = { title: "ثبت‌نام فروشنده | Shop-in-a-Link" };
export default function Page() {
  return (
    <AuthShell title="ثبت‌نام فروشنده" sub="برای ساخت فروشگاه خود، شماره موبایل را وارد کنید."
      footer={<>حساب دارید؟ <Link href="/login" className="font-bold underline">ورود</Link></>}>
      <OtpForm submitLabel="تأیید و ادامه" />
    </AuthShell>
  );
}
