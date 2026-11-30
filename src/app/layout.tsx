import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast";
import PwaRegister from "@/components/PwaRegister";

const vazir = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazir", display: "swap" });
export const metadata: Metadata = {
  title: "Shop-in-a-Link | فروشگاه شما، فقط با یک لینک",
  description: "فروشگاه‌ساز فارسی برای فروشندگان اینستاگرامی و تلگرامی",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#47301f", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body className="font-sans"><ToastProvider>{children}</ToastProvider><PwaRegister /></body>
    </html>
  );
}
