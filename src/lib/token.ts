import { SignJWT, jwtVerify } from "jose";
export const COOKIE = "sil_session";
export type Session = { uid: string; role: "ADMIN" | "SELLER" };
const key = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET باید حداقل ۳۲ کاراکتر باشد");
  return new TextEncoder().encode(s);
};
export const signToken = (s: Session) =>
  new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key());
export async function readToken(t?: string): Promise<Session | null> {
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key(), { algorithms: ["HS256"] });
    if (typeof payload.uid !== "string" || (payload.role !== "ADMIN" && payload.role !== "SELLER")) return null;
    return { uid: payload.uid, role: payload.role };
  } catch { return null; }
}
