/** کدام روش‌های پرداخت برای این فروشگاه در این محیط قابل ارائه‌اند؟ آنلاین آزمایشی هرگز در production فعال نمی‌شود. */
export function availableMethods(
  s: { acceptCard: boolean; acceptOnline: boolean; cardNumber: string | null; cardHolder: string | null },
  e: { NODE_ENV: string; PAYMENT_MODE: string; ZARINPAL_MERCHANT_ID?: string },
  planAllowsOnline = true,
) {
  const gateway = e.PAYMENT_MODE === "live" ? !!e.ZARINPAL_MERCHANT_ID : e.NODE_ENV !== "production";
  return { card: s.acceptCard && !!s.cardNumber && !!s.cardHolder, online: s.acceptOnline && gateway && planAllowsOnline };
}
