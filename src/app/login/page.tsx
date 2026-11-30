import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import OtpForm from "@/components/OtpForm";
export const metadata = { title: "ورود | Shop-in-a-Link" };
export default function Page() {
  return (
    <AuthShell title="ورود به پنل" sub="شماره موبایل خود را وارد کنید تا کد تأیید برایتان ارسال شود."
      footer={<>حساب ندارید؟ <Link href="/register" className="font-bold underline">ثبت‌نام</Link></>}>
      <OtpForm submitLabel="تأیید و ورود" />
    </AuthShell>
  );
}
