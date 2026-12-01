type P = { priceToman: number; salePriceToman: number | null };
/** قیمت واحد همیشه از دیتابیس محاسبه می‌شود: (قیمت تخفیفی یا اصلی) + افزایش تنوع */
export const unitPrice = (p: P, v?: { extraPriceToman: number } | null) => (p.salePriceToman ?? p.priceToman) + (v?.extraPriceToman ?? 0);
export const variantLabel = (v: { color: string | null; size: string | null }) => [v.color, v.size].filter(Boolean).join(" / ");
export const availableStock = (p: { stock: number }, v?: { stock: number } | null) => (v ? Math.min(v.stock, p.stock) : p.stock);
