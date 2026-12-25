import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api", "/pay", "/track", "/offline"] }], sitemap: `${getEnv().APP_URL}/sitemap.xml` };
}

export const dynamic = "force-dynamic";
