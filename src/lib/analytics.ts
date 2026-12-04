/** فروش = سفارش‌هایی که پرداختشان تأیید شده و به مراحل بعد رسیده‌اند (لغوشده و پرداخت‌نشده شامل نیست). */
export const SALES_STATUSES = ["REVIEWING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"] as const;
const TEHRAN_OFFSET_MS = 3.5 * 3600_000; // ایران بدون ساعت تابستانی (از ۱۴۰۱)
export const dayKey = (d: Date) => new Date(d.getTime() + TEHRAN_OFFSET_MS).toISOString().slice(0, 10);

export function bucketByDay(rows: { createdAt: Date; totalToman: number }[], days: number, now = new Date()) {
  const out = new Map<string, { date: string; count: number; total: number }>();
  for (let i = days - 1; i >= 0; i--) { const k = dayKey(new Date(now.getTime() - i * 864e5)); out.set(k, { date: k, count: 0, total: 0 }); }
  for (const r of rows) { const b = out.get(dayKey(r.createdAt)); if (b) { b.count += 1; b.total += r.totalToman; } }
  return [...out.values()];
}
export function topProducts(rows: { productId: string; nameSnapshot: string; quantity: number; unitPriceToman: number }[], n = 5) {
  const m = new Map<string, { productId: string; name: string; quantity: number; total: number }>();
  for (const r of rows) {
    const cur = m.get(r.productId) ?? { productId: r.productId, name: r.nameSnapshot.replace(/\s*\([^)]*\)$/, ""), quantity: 0, total: 0 };
    cur.quantity += r.quantity; cur.total += r.quantity * r.unitPriceToman; m.set(r.productId, cur);
  }
  return [...m.values()].sort((a, b) => b.total - a.total).slice(0, n);
}
