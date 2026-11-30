import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
export const metadata = { title: "رمز جدید | Shop-in-a-Link" };
export default function Page({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token ?? "";
  return (
    <AuthShell title="تعیین رمز عبور جدید">
      {token ? <AuthForm endpoint="/api/auth/reset-password" submitLabel="ثبت رمز جدید" hidden={{ token }}
        fields={[{ name: "password", label: "رمز عبور جدید", type: "password", ltr: true, hint: "حداقل ۸ کاراکتر شامل حرف انگلیسی و عدد", autoComplete: "new-password" }]} />
        : <p className="text-sm text-red-700">لینک بازیابی نامعتبر است.</p>}
    </AuthShell>
  );
}
