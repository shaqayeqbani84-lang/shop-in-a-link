import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

/** فقط وضعیت کلی؛ هیچ اطلاعات حساسی (آدرس دیتابیس، نسخه، خطا) برنمی‌گرداند. */
export async function GET() {
  let database = false;
  try { await db.$queryRaw`SELECT 1`; database = true; } catch { /* عمداً خطا را فاش نمی‌کنیم */ }
  return NextResponse.json({ status: database ? "ok" : "degraded", database }, { status: database ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
