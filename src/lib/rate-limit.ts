import { db } from "./db";
import { getEnv } from "./env";

/** محدودکننده نرخ مبتنی بر دیتابیس (کار می‌کند روی serverless و بین چند نمونه). true یعنی مجاز. */
export async function rateLimit(key: string, max: number, windowMs: number): Promise<boolean> {
  if (getEnv().DISABLE_RATE_LIMIT === "true") return true; // فقط غیر production (با اعتبارسنجی ENV تضمین می‌شود)
  const resetAt = new Date(Date.now() + windowMs);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "rate_limit" ("key","count","resetAt") VALUES (${key}, 1, ${resetAt}::timestamp)
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rate_limit"."resetAt" < (NOW() AT TIME ZONE 'UTC') THEN 1 ELSE "rate_limit"."count" + 1 END,
      "resetAt" = CASE WHEN "rate_limit"."resetAt" < (NOW() AT TIME ZONE 'UTC') THEN ${resetAt}::timestamp ELSE "rate_limit"."resetAt" END
    RETURNING "count"`;
  return Number(rows[0]?.count ?? 1) <= max;
}
