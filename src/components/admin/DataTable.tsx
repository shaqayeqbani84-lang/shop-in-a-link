import type { ReactNode } from "react";
export default function DataTable({ headers, rows, empty = "موردی وجود ندارد." }: { headers: string[]; rows: ReactNode[][]; empty?: string }) {
  if (rows.length === 0) return <p className="rounded-2xl bg-white p-6 text-center text-sm text-cocoa-700 shadow-soft">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-soft">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-cream-100"><tr>{headers.map((h, i) => <th key={i} scope="col" className="px-4 py-3 text-start font-bold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-cocoa-700/10">{r.map((c, j) => <td key={j} className="px-4 py-3 align-top">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
