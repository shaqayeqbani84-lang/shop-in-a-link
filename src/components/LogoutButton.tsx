"use client";
import { useState } from "react";
import { Button } from "@/components/ui";
export default function LogoutButton() {
  const [loading, setLoading] = useState(false);
  return (
    <Button variant="ghost" loading={loading} className="!px-4 !py-2" onClick={async () => {
      setLoading(true);
      try { await fetch("/api/auth/logout", { method: "POST" }); } finally { window.location.assign("/"); }
    }}>خروج</Button>
  );
}
