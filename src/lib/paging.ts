export const PAGE_SIZE = 25;
/** شماره صفحه امن از query string (نامعتبر → ۱) */
export function parsePage(v?: string): number {
  const n = Number.parseInt(v ?? "1", 10);
  return Number.isFinite(n) && n >= 1 && n <= 10_000 ? n : 1;
}
export const pageArgs = (page: number, size = PAGE_SIZE) => ({ skip: (page - 1) * size, take: size });
export function pageInfo(total: number, page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(Math.max(1, page), pages);
  return { page: p, pages, total, hasPrev: p > 1, hasNext: p < pages };
}
