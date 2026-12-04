import { toFaDigits } from "@/lib/format";
/** نمودار میله‌ای ساده و دسترس‌پذیر (بدون کتابخانه)؛ جدول مخفی برای screen reader. */
export default function BarChart({ data, unit, title }: { data: { label: string; value: number }[]; unit: string; title: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure className="rounded-2xl bg-white p-5 shadow-soft">
      <figcaption className="mb-4 font-bold">{title}</figcaption>
      <div role="img" aria-label={`${title}: ${data.length} روز`} className="flex h-40 items-end gap-1">
        {data.map((d) => <div key={d.label} title={`${d.label}: ${toFaDigits(d.value.toLocaleString("en-US"))} ${unit}`} className="flex-1 rounded-t bg-clay-400" style={{ height: `${Math.max(2, (d.value / max) * 100)}%` }} />)}
      </div>
      <div className="mt-2 flex justify-between text-xs text-cocoa-700"><span>{data[0]?.label}</span><span>{data[data.length - 1]?.label}</span></div>
      <table className="sr-only"><caption>{title}</caption><tbody>{data.map((d) => <tr key={d.label}><th scope="row">{d.label}</th><td>{toFaDigits(d.value)} {unit}</td></tr>)}</tbody></table>
    </figure>
  );
}
