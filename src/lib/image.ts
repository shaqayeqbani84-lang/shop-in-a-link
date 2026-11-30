export type Sniffed = { ext: "jpg" | "png" | "webp"; mime: string };
/** نوع واقعی تصویر را از بایت‌های ابتدایی فایل تشخیص می‌دهد (نه از نام یا Content-Type کاربر). SVG و GIF عمداً رد می‌شوند. */
export function sniffImage(b: Uint8Array): Sniffed | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return { ext: "png", mime: "image/png" };
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}
