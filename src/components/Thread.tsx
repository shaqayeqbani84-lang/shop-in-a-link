import { formatJalaliTime } from "@/lib/format";
export type Msg = { id: string; isStaff: boolean; body: string; createdAt: Date };
export default function Thread({ messages }: { messages: Msg[] }) {
  return (
    <ul className="space-y-3">{messages.map((m) => (
      <li key={m.id} className={`rounded-2xl p-4 text-sm shadow-soft ${m.isStaff ? "bg-cream-200" : "bg-white"}`}>
        <p className="mb-1 text-xs font-bold text-cocoa-700">{m.isStaff ? "پشتیبانی" : "فروشنده"} — {formatJalaliTime(m.createdAt)}</p>
        <p className="whitespace-pre-line leading-7">{m.body}</p>
      </li>))}</ul>
  );
}
