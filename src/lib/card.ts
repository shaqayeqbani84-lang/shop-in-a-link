import { toEnDigits } from "./format";
export const normalizeCard = (v: string) => toEnDigits(v).replace(/[\s-]/g, "");
/** شماره کارت ۱۶ رقمی با الگوریتم Luhn (کارت‌های بانکی ایران) */
export function isValidCard(n: string): boolean {
  if (!/^\d{16}$/.test(n)) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) { let d = Number(n[15 - i]); if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; } sum += d; }
  return sum % 10 === 0;
}
export const formatCard = (n: string) => n.replace(/(\d{4})(?=\d)/g, "$1 ");
