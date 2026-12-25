import { z } from "zod";
export const shippingMethodSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,20}$/, "شناسه روش ارسال نامعتبر است."),
  name: z.string().trim().min(2, "نام روش ارسال را وارد کنید.").max(40),
  feeToman: z.number({ invalid_type_error: "هزینه ارسال معتبر نیست." }).int().min(0).max(10_000_000),
});
export type ShippingMethod = z.infer<typeof shippingMethodSchema>;
/** روش‌های ارسال فروشگاه؛ اگر تعریف نشده باشد، یک روش ساده با هزینه ثابت فروشگاه. */
export function getShippingMethods(store: { shippingFeeToman: number; shippingMethods: unknown }): ShippingMethod[] {
  const arr = Array.isArray(store.shippingMethods) ? store.shippingMethods : [];
  const ok: ShippingMethod[] = [];
  for (const x of arr) { const r = shippingMethodSchema.safeParse(x); if (r.success) ok.push(r.data); }
  return ok.length ? ok : [{ id: "default", name: "ارسال", feeToman: store.shippingFeeToman }];
}
