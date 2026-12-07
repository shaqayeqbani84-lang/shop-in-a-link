import Link from "next/link";
import { toFaDigits } from "@/lib/format";
import { PAGE_SIZE, pageInfo } from "@/lib/paging";

/** صفحه‌بندی سمت سرور با لینک (بدون JS)؛ پارامترهای فیلتر/جست‌وجو حفظ می‌شوند. */
export default function Pager({ basePath, params, total, page, size = PAGE_SIZE }: { basePath: string; params: Record<string, string | undefined>; total: number; page: number; size?: number }) {
  const info = pageInfo(total, page, size);
  if (info.pages <= 1) return null;
  const href = (p: number) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries(params)) if (v && k !== "page") u.set(k, v); u.set("page", String(p)); return `${basePath}?${u}`; };
  const dim = "text-cocoa-700/50";
  return (
    <nav aria-label="صفحه‌بندی" className="mt-4 flex items-center justify-center gap-4 text-sm">
      {info.hasPrev ? <Link href={href(info.page - 1)} rel="prev" className="underline">قبلی</Link> : <span className={dim}>قبلی</span>}
      <span>صفحه {toFaDigits(info.page)} از {toFaDigits(info.pages)} ({toFaDigits(total)} مورد)</span>
      {info.hasNext ? <Link href={href(info.page + 1)} rel="next" className="underline">بعدی</Link> : <span className={dim}>بعدی</span>}
    </nav>
  );
}
