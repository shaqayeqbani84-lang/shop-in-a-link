const FA = "۰۱۲۳۴۵۶۷۸۹";
export const toFaDigits = (v: string | number) => String(v).replace(/\d/g, (d) => FA[+d]);
export const toEnDigits = (v: string) =>
  v.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
export const formatToman = (n: number) => `${toFaDigits(n.toLocaleString("en-US"))} تومان`;
export const formatJalali = (d: Date) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "long", day: "numeric" }).format(d);
/** «YYYY-MM-DD» (به وقت تهران) → روز و ماه شمسی کوتاه */
export const formatJalaliDay = (key: string) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "numeric", day: "numeric", timeZone: "UTC" }).format(new Date(key + "T12:00:00Z"));
export const formatJalaliTime = (d: Date) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" }).format(d);
export const isValidIranMobile = (v: string) => /^09\d{9}$/.test(toEnDigits(v));

/** ورودی پولی (اعداد فارسی/جداکننده هزارگان) را به عدد صحیح تبدیل می‌کند؛ نامعتبر → null */
export function parseMoney(v: string): number | null {
  const t = toEnDigits(v).replace(/[,٬،\s]/g, "");
  return /^\d+$/.test(t) ? Number(t) : null;
}
/** اسلاگ ساده؛ حروف فارسی/انگلیسی و عدد را نگه می‌دارد */
export function slugify(s: string): string {
  const r = s.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\u0600-\u06FF-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return r || "cat";
}
