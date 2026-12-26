import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export const OTP_TTL_MS = 5 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_MS = 60_000;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60_000;

export const generateOtp = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
export const hashOtp = (secret: string, phone: string, code: string) =>
  createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex");
export function verifyOtpHash(secret: string, phone: string, code: string, stored: string) {
  const a = Buffer.from(hashOtp(secret, phone, code), "hex");
  const b = Buffer.from(stored, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
/** کد آزمایشی: در حالت DEMO_MODE، یا در توسعه با پرچم OTP_DEBUG_SHOW_CODE. */
export const shouldExposeOtp = (e: { NODE_ENV: string; OTP_DEBUG_SHOW_CODE: string; DEMO_MODE?: string }) =>
  e.DEMO_MODE === "true" || (e.NODE_ENV !== "production" && e.OTP_DEBUG_SHOW_CODE === "true");
export const newSessionToken = () => randomBytes(32).toString("hex");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const maskPhone = (p: string) => `${p.slice(0, 4)}***${p.slice(-4)}`;
