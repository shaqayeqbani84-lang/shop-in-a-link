import type { Gateway } from "./gateway";
const API = "https://payment.zarinpal.com/pg/v4/payment";
const START = "https://payment.zarinpal.com/pg/StartPay/";

/** درگاه زرین‌پال (API نسخه ۴). مبلغ در سیستم ما تومان است و به ریال (×۱۰) ارسال می‌شود. */
export function createZarinpal(merchantId: string, fetchFn: typeof fetch = fetch): Gateway {
  async function post(path: string, body: object) {
    const res = await fetchFn(`${API}/${path}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
    return (await res.json().catch(() => null)) as { data?: { code?: number; authority?: string; ref_id?: number | string } } | null;
  }
  return {
    sandbox: false,
    async request({ amountToman, description, callbackUrl, mobile }) {
      const j = await post("request.json", { merchant_id: merchantId, amount: amountToman * 10, callback_url: callbackUrl, description, metadata: mobile ? { mobile } : {} });
      const d = j?.data;
      if (!d || d.code !== 100 || !d.authority) throw new Error("gateway_request_failed");
      return { authority: d.authority, payUrl: START + d.authority };
    },
    async verify({ authority, amountToman }) {
      const j = await post("verify.json", { merchant_id: merchantId, amount: amountToman * 10, authority });
      const d = j?.data;
      // کد ۱۰۰ = موفق، ۱۰۱ = قبلاً تأیید شده
      return d && (d.code === 100 || d.code === 101) ? { ok: true, refId: String(d.ref_id ?? "") } : { ok: false };
    },
  };
}
