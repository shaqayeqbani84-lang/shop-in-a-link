import { NextResponse, type NextRequest } from "next/server";
import { sessionCookieName } from "@/lib/cookie";

/** فقط فیلتر سریع (Edge، بدون دیتابیس). اعتبار واقعی نشست در requireUser سمت سرور بررسی می‌شود. */
export function middleware(req: NextRequest) {
  if (!req.cookies.get(sessionCookieName())?.value) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
