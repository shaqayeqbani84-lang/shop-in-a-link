import AuthShell from "@/components/AuthShell";
import TrackForm from "@/components/TrackForm";
export const metadata = { title: "پیگیری سفارش | Shop-in-a-Link" };
export default function Page() {
  return <AuthShell title="پیگیری سفارش" sub="کد پیگیری و شماره موبایل ثبت‌شده در سفارش را وارد کنید."><TrackForm /></AuthShell>;
}
