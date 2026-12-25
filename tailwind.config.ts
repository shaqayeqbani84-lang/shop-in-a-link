import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { 50: "#fffaf5", 100: "#fdf1e7", 200: "#f8e1d0", 300: "#efc9ac" },
        clay: { 400: "rgb(var(--clay-400) / <alpha-value>)", 500: "rgb(var(--clay-500) / <alpha-value>)" },
        cocoa: { 700: "rgb(var(--cocoa-700) / <alpha-value>)", 800: "rgb(var(--cocoa-800) / <alpha-value>)", 900: "rgb(var(--cocoa-900) / <alpha-value>)" },
      },
      fontFamily: { sans: ["var(--font-vazir)", "Tahoma", "sans-serif"] },
      boxShadow: { soft: "0 10px 30px -14px rgba(92,61,46,.35)" },
    },
  },
  plugins: [],
} satisfies Config;
