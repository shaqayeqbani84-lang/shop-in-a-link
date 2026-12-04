import AppShell from "@/components/AppShell";
import LogoutButton from "@/components/LogoutButton";
import PaymentSettingsForm from "@/components/seller/PaymentSettingsForm";
import { Alert, Card } from "@/components/ui";
import { getEnv } from "@/lib/env";
import { getEntitlements } from "@/lib/subscription";
import { availableMethods } from "@/lib/payment/methods";
import { requireSeller } from "@/lib/seller";
export const metadata = { title: "تنظیمات پرداخت | Shop-in-a-Link" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const { user, store } = await requireSeller();
  const env = getEnv(); const ent = await getEntitlements(user.id); const m = availableMethods(store, env, ent.allowOnline);
  return (
    <AppShell title="تنظیمات پرداخت" actions={<LogoutButton />}>
      <div className="max-w-lg space-y-4">
        {!ent.allowOnline && <Alert>پلن فعلی شما پرداخت آنلاین را شامل نمی‌شود. برای فعال‌سازی، پلن را ارتقا دهید.</Alert>}
        <Alert kind={m.online ? "info" : "error"}>
          {env.PAYMENT_MODE === "live" ? (m.online ? "درگاه آنلاین آماده است." : "درگاه آنلاین فعال نیست (فروشگاه آن را خاموش کرده است).")
            : env.NODE_ENV === "production" ? "درگاه آنلاین هنوز پیکربندی نشده است؛ فقط کارت‌به‌کارت در دسترس است."
            : "حالت آزمایشی: پرداخت آنلاین واقعی نیست و فقط برای تست است."}
        </Alert>
        {!m.card && <Alert>برای فعال‌شدن کارت‌به‌کارت، شماره کارت و نام صاحب حساب را کامل کنید و گزینه را روشن بگذارید.</Alert>}
        <Card><PaymentSettingsForm initial={{ acceptCard: store.acceptCard, acceptOnline: store.acceptOnline, cardNumber: store.cardNumber ?? "", cardHolder: store.cardHolder ?? "" }} /></Card>
      </div>
    </AppShell>
  );
}
