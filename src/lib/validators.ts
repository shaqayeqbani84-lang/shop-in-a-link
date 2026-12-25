import { z } from "zod";
import { toEnDigits } from "./format";
import { isValidCard, normalizeCard } from "./card";
import { shippingMethodSchema } from "./shipping";
import { THEME_KEYS } from "./theme";

export const phone = z.string().trim().transform(toEnDigits).refine((v) => /^09\d{9}$/.test(v), "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).");
export const otpCode = z.string().trim().transform(toEnDigits).refine((v) => /^\d{6}$/.test(v), "کد تأیید ۶ رقم است.");
export const otpRequestSchema = z.object({ phone });
export const otpVerifySchema = z.object({ phone, code: otpCode });
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "اطلاعات واردشده معتبر نیست.";

// ---------- فروشگاه و کاتالوگ ----------
const RESERVED = ["admin", "api", "store", "login", "register", "dashboard", "support", "help", "pricing", "features", "terms", "privacy", "track", "offline"];
export const username = z.string().trim().toLowerCase()
  .regex(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/, "نام کاربری ۳ تا ۳۰ حرف انگلیسی کوچک، عدد یا خط‌تیره باشد.")
  .refine((v) => !RESERVED.includes(v), "این نام کاربری مجاز نیست.");
const opt = (re: RegExp, msg: string) => z.string().trim().max(40).regex(re, msg).or(z.literal("")).optional();

export const storeUpdateSchema = z.object({
  title: z.string().trim().min(2, "نام فروشگاه حداقل ۲ حرف است.").max(60),
  description: z.string().trim().max(300, "توضیحات حداکثر ۳۰۰ حرف است.").optional(),
  instagram: opt(/^[A-Za-z0-9._]{1,30}$/, "آیدی اینستاگرام معتبر نیست."),
  telegram: opt(/^[A-Za-z0-9_]{5,32}$/, "آیدی تلگرام معتبر نیست."),
  shippingFeeToman: z.number({ invalid_type_error: "هزینه ارسال معتبر نیست." }).int().min(0).max(10_000_000).optional(),
  contactPhone: z.string().trim().transform(toEnDigits).refine((v) => v === "" || /^0\d{9,10}$/.test(v), "شماره تماس معتبر نیست.").optional(),
  contactEmail: z.string().trim().max(80).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "ایمیل معتبر نیست.").optional(),
  themeColor: z.enum(THEME_KEYS).optional(),
  shippingMethods: z.array(shippingMethodSchema).max(3, "حداکثر ۳ روش ارسال.").optional(),
});
export const storeCreateSchema = storeUpdateSchema.extend({ username });
export const categorySchema = z.object({ name: z.string().trim().min(2, "نام دسته حداقل ۲ حرف است.").max(40) });

const num = (msg: string) => ({ invalid_type_error: msg, required_error: msg });
const price = z.number(num("قیمت معتبر نیست.")).int().min(1000, "قیمت حداقل ۱٬۰۰۰ تومان است.").max(1_000_000_000, "قیمت بیش از حد مجاز است.");
const variant = z.object({
  color: z.string().trim().max(30).optional(),
  size: z.string().trim().max(30).optional(),
  extraPriceToman: z.number(num("قیمت تنوع معتبر نیست.")).int().min(0).max(1_000_000_000),
  stock: z.number(num("موجودی تنوع معتبر نیست.")).int().min(0).max(100_000),
}).refine((v) => !!(v.color || v.size), "هر تنوع باید رنگ یا سایز داشته باشد.");

export const productSchema = z.object({
  name: z.string().trim().min(2, "نام محصول حداقل ۲ حرف است.").max(120),
  description: z.string().trim().max(2000, "توضیحات حداکثر ۲۰۰۰ حرف است.").default(""),
  priceToman: price,
  salePriceToman: price.nullable().optional(),
  stock: z.number(num("موجودی معتبر نیست.")).int().min(0).max(100_000),
  categoryId: z.string().min(1).nullable().optional(),
  isActive: z.boolean(),
  variants: z.array(variant).max(20, "حداکثر ۲۰ تنوع مجاز است."),
}).refine((p) => p.salePriceToman == null || p.salePriceToman < p.priceToman, { message: "قیمت تخفیف‌خورده باید کمتر از قیمت اصلی باشد.", path: ["salePriceToman"] });
export type ProductInput = z.infer<typeof productSchema>;
export const LIMITS = { categories: 50, products: 500, imagesPerProduct: 8 } as const;

// ---------- سبد و سفارش ----------
export const cartItemSchema = z.object({ productId: z.string().min(1), variantId: z.string().min(1).nullable().optional(), quantity: z.number().int().min(1).max(20) });
export const cartQtySchema = z.object({ quantity: z.number().int().min(1, "تعداد حداقل ۱ است.").max(20, "حداکثر ۲۰ عدد.") });
export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "نام و نام خانوادگی را وارد کنید.").max(80),
  phone,
  province: z.string().trim().min(2, "استان را وارد کنید.").max(40),
  city: z.string().trim().min(2, "شهر را وارد کنید.").max(40),
  postalCode: z.string().trim().transform(toEnDigits).refine((v) => /^\d{10}$/.test(v), "کد پستی باید ۱۰ رقم باشد."),
  line: z.string().trim().min(5, "نشانی را کامل وارد کنید.").max(300),
  note: z.string().trim().max(300).optional(),
  paymentMethod: z.enum(["ONLINE", "CARD_TO_CARD"], { errorMap: () => ({ message: "روش پرداخت را انتخاب کنید." }) }),
  shippingId: z.string().max(20).optional(),
  idempotencyKey: z.string().min(16).max(64),
});
export const trackSchema = z.object({ code: z.string().trim().toUpperCase().regex(/^SL-[A-Z0-9]{8}$/, "کد پیگیری معتبر نیست."), phone });

// ---------- پرداخت ----------
export const paymentSettingsSchema = z.object({
  acceptCard: z.boolean(), acceptOnline: z.boolean(),
  cardNumber: z.string().trim().transform(normalizeCard).optional(),
  cardHolder: z.string().trim().max(60).optional(),
}).superRefine((d, ctx) => {
  if (d.acceptCard) {
    if (!d.cardNumber || !isValidCard(d.cardNumber)) ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "شماره کارت معتبر نیست (۱۶ رقم)." });
    if (!d.cardHolder || d.cardHolder.length < 2) ctx.addIssue({ code: "custom", path: ["cardHolder"], message: "نام صاحب حساب را وارد کنید." });
  } else if (d.cardNumber && !isValidCard(d.cardNumber)) ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "شماره کارت معتبر نیست (۱۶ رقم)." });
});
export const paymentActionSchema = z.object({ action: z.enum(["approve", "reject"]), reason: z.string().trim().max(200).optional() });
export const orderCodeSchema = z.object({ code: z.string().trim().toUpperCase().regex(/^SL-[A-Z0-9]{8}$/, "کد پیگیری معتبر نیست.") });

// ---------- ادمین، تعرفه، پشتیبانی ----------
export const toggleSchema = z.object({ entity: z.enum(["user", "store", "storeFeatured", "product"]), id: z.string().min(1), isActive: z.boolean() });
export const planSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]{2,30}$/, "شناسه پلن ۲ تا ۳۰ حرف انگلیسی کوچک، عدد یا خط‌تیره باشد.").optional(),
  name: z.string().trim().min(2, "نام پلن را وارد کنید.").max(30),
  priceToman: z.number({ invalid_type_error: "قیمت معتبر نیست." }).int().min(0).max(1_000_000_000),
  maxProducts: z.number({ invalid_type_error: "سقف محصول معتبر نیست." }).int().min(1).max(100_000),
  durationDays: z.number({ invalid_type_error: "مدت معتبر نیست." }).int().min(1).max(3650),
  allowOnline: z.boolean(), advancedReports: z.boolean(), isActive: z.boolean(),
  features: z.array(z.string().trim().min(1).max(80)).max(10),
});
export const assignSchema = z.object({ phone, planSlug: z.string().min(1), days: z.number().int().min(1).max(3650).optional(), extend: z.boolean().optional() });
export const ticketCreateSchema = z.object({ subject: z.string().trim().min(3, "موضوع را وارد کنید.").max(100), body: z.string().trim().min(5, "متن پیام را وارد کنید.").max(2000), category: z.enum(["GENERAL", "PLAN", "PAYMENT", "TECH"]).default("GENERAL") });
export const ticketMessageSchema = z.object({ body: z.string().trim().min(1, "متن پیام را وارد کنید.").max(2000) });
export const ticketStatusSchema = z.object({ status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]) });

export const cartItemUpdateSchema = z.object({ quantity: z.number().int().min(1, "تعداد حداقل ۱ است.").max(20, "حداکثر ۲۰ عدد.").optional(), variantId: z.string().min(1).optional() })
  .refine((d) => d.quantity !== undefined || d.variantId !== undefined, "تغییری ارسال نشده است.");
export const usernameChangeSchema = z.object({ username });
