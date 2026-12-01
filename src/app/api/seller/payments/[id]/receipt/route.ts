import { db } from "@/lib/db";
import { apiSellerStore } from "@/lib/seller";

/** رسید فقط برای فروشگاه مالک سفارش قابل مشاهده است (نه عمومی، نه کش‌شدنی). */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const c = await apiSellerStore(req);
  if ("error" in c) return c.error;
  const r = await db.paymentReceipt.findFirst({ where: { paymentId: params.id, payment: { order: { storeId: c.store.id } } } });
  if (!r) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(r.data), { headers: { "Content-Type": r.mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store", "Content-Disposition": "inline" } });
}
