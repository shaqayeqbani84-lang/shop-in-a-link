import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import { Alert } from "@/components/ui";
import { requireUser } from "@/lib/session";
export const dynamic = "force-dynamic";
// پایه کنترل دسترسی نقش‌محور؛ پنل کامل ادمین در فاز ۶.
export default async function Page() {
  await requireUser(["ADMIN"]);
  return <AppShell title="مدیریت سیستم" actions={<LogoutButton />}><Alert>پنل مدیریت در فاز ۶ تکمیل می‌شود.</Alert></AppShell>;
}
