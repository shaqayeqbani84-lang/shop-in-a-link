import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast";
import PwaRegister from "@/components/PwaRegister";

const vazir = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazir", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: "Shop-in-a-Link | فروشگاه شما، فقط با یک لینک",
  description: "فروشگاه‌ساز فارسی برای فروشندگان اینستاگرامی و تلگرامی",
  manifest: "/manifest.webmanifest",
  openGraph: { title: "Shop-in-a-Link | فروشگاه شما، فقط با یک لینک", description: "فروشگاه‌ساز فارسی برای فروشندگان اینستاگرامی و تلگرامی", locale: "fa_IR", type: "website", images: [{ url: "/og-image.jpg", width: 1200, height: 630 }] },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#47301f", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body className="font-sans"><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:shadow-soft">پرش به محتوا</a><ToastProvider>{children}</ToastProvider><PwaRegister /></body>
    </html>
  );
}
