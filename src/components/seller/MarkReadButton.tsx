"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { api } from "@/lib/client";
export default function MarkReadButton() {
  const router = useRouter();
  return <Button variant="ghost" onClick={async () => { await api("POST", "/api/seller/notifications"); router.refresh(); }}>علامت‌گذاری همه به‌عنوان خوانده‌شده</Button>;
}
