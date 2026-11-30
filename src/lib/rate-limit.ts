// نسخه ساده در حافظه؛ برای چند سرور باید با Redis جایگزین شود.
const hits = new Map<string, { n: number; reset: number }>();
export function allow(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n += 1;
  return h.n <= max;
}
