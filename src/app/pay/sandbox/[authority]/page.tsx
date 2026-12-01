import { notFound } from "next/navigation";
import SandboxPay from "@/components/store/SandboxPay";
import { Alert, Card } from "@/components/ui";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { formatToman } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = { title: "درگاه آزمایشی", robots: { index: false } };

export default async function Page({ params }: { params: { authority: string } }) {
  const env = getEnv();
  if (env.PAYMENT_MODE === "live" || env.NODE_ENV === "production") notFound();
  const pay = await db.payment.findUnique({ where: { authority: params.authority } });
  if (!pay || pay.status !== "PENDING") notFound();
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <Alert kind="error">درگاه آزمایشی توسعه — هیچ پرداخت واقعی انجام نمی‌شود.</Alert>
      <Card className="space-y-4 text-center"><p className="text-sm text-cocoa-700">مبلغ</p><p className="text-2xl font-extrabold">{formatToman(pay.amountToman)}</p><SandboxPay authority={params.authority} /></Card>
    </main>
  );
}
