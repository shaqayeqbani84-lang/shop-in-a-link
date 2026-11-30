import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
export const metadata = { title: "بازیابی رمز عبور | Shop-in-a-Link" };
export default function Page() {
  return (
    <AuthShell title="بازیابی رمز عبور" sub="شماره موبایل خود را وارد کنید."
      footer={<Link href="/login" className="font-bold underline">بازگشت به ورود</Link>}>
      <AuthForm endpoint="/api/auth/forgot-password" submitLabel="ارسال لینک بازیابی" fields={[{ name: "phone", label: "شماره موبایل", ltr: true }]} />
    </AuthShell>
  );
}
