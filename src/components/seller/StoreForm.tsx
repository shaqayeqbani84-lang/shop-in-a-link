"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field } from "@/components/ui";
import { Textarea } from "@/components/ui/forms";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { parseMoney } from "@/lib/format";

type Init = { title: string; description: string; instagram: string; telegram: string; shipping: string; username?: string };
/** حالت ساخت (بدون initial) و ویرایش (با initial). نام کاربری بعد از ساخت قابل تغییر نیست. */
export default function StoreForm({ initial }: { initial?: Init }) {
  const router = useRouter(); const toast = useToast();
  const [v, setV] = useState<Init>(initial ?? { title: "", description: "", instagram: "", telegram: "", shipping: "0", username: "" });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const set = (k: keyof Init) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const body = { title: v.title, description: v.description, instagram: v.instagram, telegram: v.telegram, shippingFeeToman: parseMoney(v.shipping || "0"), ...(initial ? {} : { username: v.username }) };
    const r = await api(initial ? "PATCH" : "POST", "/api/seller/store", body);
    setLoading(false);
    if (!r.ok) return setError(r.error);
    toast("success", initial ? "تنظیمات ذخیره شد." : "فروشگاه ساخته شد."); router.refresh();
  }
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field id="title" label="نام فروشگاه" value={v.title} onChange={set("title")} />
      {!initial && <Field id="username" label="نام کاربری (آدرس فروشگاه)" ltr value={v.username} onChange={set("username")} hint="مثال: sara-craft — بعداً قابل تغییر نیست" />}
      <Textarea id="description" label="توضیحات کوتاه" value={v.description} onChange={set("description")} />
      <Field id="instagram" label="آیدی اینستاگرام (اختیاری)" ltr value={v.instagram} onChange={set("instagram")} />
      <Field id="telegram" label="آیدی تلگرام (اختیاری)" ltr value={v.telegram} onChange={set("telegram")} />
      <Field id="shipping" label="هزینه ارسال (تومان)" ltr inputMode="numeric" value={v.shipping} onChange={set("shipping")} hint="برای ارسال رایگان ۰ وارد کنید" />
      {error && <Alert kind="error">{error}</Alert>}
      <Button type="submit" loading={loading}>{initial ? "ذخیره تغییرات" : "ساخت فروشگاه"}</Button>
    </form>
  );
}
