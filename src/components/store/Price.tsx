import { formatToman } from "@/lib/format";
export default function Price({ price, sale }: { price: number; sale: number | null }) {
  return sale != null
    ? <span><span className="font-extrabold text-clay-500">{formatToman(sale)}</span> <del className="text-xs text-cocoa-700/70">{formatToman(price)}</del></span>
    : <span className="font-extrabold">{formatToman(price)}</span>;
}
