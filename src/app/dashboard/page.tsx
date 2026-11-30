import Link from "next/link";
import { requireUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const user = await requireUser();
  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold">سلام {user.name}</h1><LogoutButton /></div>
      {user.store && <p className="mt-4 text-sm">آدرس فروشگاه شما: <Link dir="ltr" className="underline" href={`/store/${user.store.username}`}>/store/{user.store.username}</Link></p>}
      <p className="mt-6 rounded-2xl bg-white p-5 text-sm shadow-soft">پنل فروشنده در فاز ۴ تکمیل می‌شود.</p>
    </main>
  );
}
