import { getEnv } from "../env";
import type { Gateway } from "./gateway";
import { createSandbox } from "./sandbox";
import { createZarinpal } from "./zarinpal";

export function getGateway(): Gateway {
  const e = getEnv();
  if (e.PAYMENT_MODE === "live") return createZarinpal(e.ZARINPAL_MERCHANT_ID!);
  if (e.NODE_ENV === "production") throw new Error("درگاه آزمایشی در production مجاز نیست");
  return createSandbox(e.APP_URL);
}
