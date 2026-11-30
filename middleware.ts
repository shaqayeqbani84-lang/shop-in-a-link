import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readToken } from "@/lib/token";

export async function middleware(req: NextRequest) {
  const s = await readToken(req.cookies.get(COOKIE)?.value);
  const path = req.nextUrl.pathname;
  if (!s) return NextResponse.redirect(new URL("/login", req.url));
  if (path.startsWith("/admin") && s.role !== "ADMIN") return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
