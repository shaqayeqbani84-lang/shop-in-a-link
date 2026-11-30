import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getEnv } from "./env";

export interface Storage { put(key: string, data: Buffer, mime: string): Promise<string>; remove(url: string): Promise<void>; }
export const LOCAL_DIR = path.join(process.cwd(), ".uploads");
export const MEDIA_PREFIX = "/api/media/";
export const KEY_RE = /^[a-z0-9]+\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

/** فقط برای توسعه (در production با اعتبارسنجی ENV رد می‌شود). */
const local: Storage = {
  async put(key, data) {
    if (!KEY_RE.test(key)) throw new Error("کلید فایل نامعتبر است");
    const file = path.join(LOCAL_DIR, key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
    return MEDIA_PREFIX + key;
  },
  async remove(url) {
    if (!url.startsWith(MEDIA_PREFIX)) return;
    const key = url.slice(MEDIA_PREFIX.length);
    if (KEY_RE.test(key)) await unlink(path.join(LOCAL_DIR, key)).catch(() => {});
  },
};
export async function getStorage(): Promise<Storage> {
  const env = getEnv();
  if (env.STORAGE_PROVIDER === "blob") {
    const { put, del } = await import("@vercel/blob");
    const token = env.BLOB_READ_WRITE_TOKEN!;
    return {
      async put(key, data, mime) { return (await put(`products/${key}`, data, { access: "public", contentType: mime, token, addRandomSuffix: false })).url; },
      async remove(url) { await del(url, { token }).catch(() => {}); },
    };
  }
  return local;
}
