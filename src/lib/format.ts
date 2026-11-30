const FA = "۰۱۲۳۴۵۶۷۸۹";
export const toFaDigits = (v: string | number) => String(v).replace(/\d/g, (d) => FA[+d]);
export const toEnDigits = (v: string) =>
  v.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
export const formatToman = (n: number) => `${toFaDigits(n.toLocaleString("en-US"))} تومان`;
export const formatJalali = (d: Date) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "long", day: "numeric" }).format(d);
export const isValidIranMobile = (v: string) => /^09\d{9}$/.test(toEnDigits(v));
