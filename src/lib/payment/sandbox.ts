import { randomBytes } from "node:crypto";
import { db } from "../db";
import type { Gateway } from "./gateway";

/** درگاه آزمایشی داخلی: هیچ پولی جابه‌جا نمی‌شود. فقط در توسعه (در production با availableMethods غیرفعال است). */
export function createSandbox(appUrl: string): Gateway {
  return {
    sandbox: true,
    async request() {
      const authority = "SBX" + randomBytes(16).toString("hex");
      return { authority, payUrl: `${appUrl}/pay/sandbox/${authority}` };
    },
    async verify({ authority }) {
      const p = await db.payment.findUnique({ where: { authority }, select: { refId: true } });
      return p?.refId?.startsWith("SANDBOX-") ? { ok: true, refId: p.refId } : { ok: false };
    },
  };
}
