import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
const vazir = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazir", display: "swap" });
export const metadata: Metadata = { title: "Shop-in-a-Link | فروشگاه شما، فقط با یک لینک", description: "برای فروشندگان اینستاگرامی و تلگرامی" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="fa" dir="rtl" className={vazir.variable}><body className="font-sans">{children}</body></html>);
}
