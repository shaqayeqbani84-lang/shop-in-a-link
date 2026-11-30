import { readFile } from "node:fs/promises";
import path from "node:path";
import { getEnv } from "@/lib/env";
import { KEY_RE, LOCAL_DIR } from "@/lib/storage";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
/** فقط برای ذخیره محلی در توسعه؛ با blob این مسیر 404 می‌دهد. */
export async function GET(_: Request, { params }: { params: { key: string[] } }) {
  if (getEnv().STORAGE_PROVIDER !== "local") return new Response(null, { status: 404 });
  const key = params.key.join("/");
  if (!KEY_RE.test(key)) return new Response(null, { status: 404 });
  try {
    const data = await readFile(path.join(LOCAL_DIR, key));
    return new Response(data, { headers: { "Content-Type": TYPES[key.split(".").pop()!], "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response(null, { status: 404 }); }
}
