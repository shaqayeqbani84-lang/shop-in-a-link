import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { 50: "#fffaf5", 100: "#fdf1e7", 200: "#f8e1d0", 300: "#efc9ac" },
        clay: { 400: "#cf9667", 500: "#b87a4b" },
        cocoa: { 700: "#5c3d2e", 800: "#47301f", 900: "#3a2418" },
      },
      fontFamily: { sans: ["var(--font-vazir)", "Tahoma", "sans-serif"] },
      boxShadow: { soft: "0 10px 30px -14px rgba(92,61,46,.35)" },
    },
  },
  plugins: [],
} satisfies Config;
