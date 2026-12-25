"use client";
import { Button } from "@/components/ui";
import { useToast } from "@/components/toast";
export default function CopyLink({ path }: { path: string }) {
  const toast = useToast();
  async function copy() {
    const url = `${window.location.origin}${path}`;
    try { await navigator.clipboard.writeText(url); toast("success", "لینک فروشگاه کپی شد."); } catch { window.prompt("لینک فروشگاه را کپی کنید:", url); }
  }
  return <Button type="button" variant="ghost" onClick={copy}>کپی لینک</Button>;
}
