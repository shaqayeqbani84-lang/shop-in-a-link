export const ORDER_STATUSES = ["NEW", "AWAITING_PAYMENT", "AWAITING_PAYMENT_REVIEW", "REVIEWING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatusKey = (typeof ORDER_STATUSES)[number];
export const STATUS_LABEL: Record<OrderStatusKey, string> = {
  NEW: "جدید", AWAITING_PAYMENT: "در انتظار پرداخت", AWAITING_PAYMENT_REVIEW: "در انتظار تأیید پرداخت", REVIEWING: "در حال بررسی",
  CONFIRMED: "تأیید شده", PREPARING: "در حال آماده‌سازی", SHIPPED: "ارسال شده", DELIVERED: "تحویل داده شده", CANCELLED: "لغو شده",
};
// انتقال‌های مجاز. «در انتظار پرداخت → در حال بررسی» تأیید دستی پرداخت است تا فاز ۵ (تأیید خودکار/رسید) اضافه شود.
const NEXT: Record<OrderStatusKey, OrderStatusKey[]> = {
  NEW: ["AWAITING_PAYMENT", "REVIEWING", "CANCELLED"],
  AWAITING_PAYMENT: ["AWAITING_PAYMENT_REVIEW", "REVIEWING", "CANCELLED"],
  AWAITING_PAYMENT_REVIEW: ["AWAITING_PAYMENT", "REVIEWING", "CANCELLED"],
  REVIEWING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
export const nextStatuses = (s: OrderStatusKey) => NEXT[s];
export const canTransition = (from: OrderStatusKey, to: OrderStatusKey) => NEXT[from].includes(to);
export const TIMELINE = ["ثبت سفارش", "در حال بررسی", "تأیید شده", "آماده‌سازی", "ارسال شده", "تحویل شده"];
/** مرحله فعلی در خط زمانی مشتری؛ لغو شده = -1 */
export function timelineIndex(s: OrderStatusKey): number {
  return { NEW: 0, AWAITING_PAYMENT: 0, AWAITING_PAYMENT_REVIEW: 0, REVIEWING: 1, CONFIRMED: 2, PREPARING: 3, SHIPPED: 4, DELIVERED: 5, CANCELLED: -1 }[s];
}
