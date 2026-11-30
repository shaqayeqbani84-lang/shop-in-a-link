import { fail, readJson, sameOrigin } from "@/lib/http";
import { firstError, otpVerifySchema } from "@/lib/validators";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("درخواست نامعتبر است.", 403);
  const p = otpVerifySchema.safeParse(await readJson(req));
  if (!p.success) return fail(firstError(p.error));
  return fail("ورود با کد تأیید در فاز ۲ فعال می‌شود.", 501);
}
