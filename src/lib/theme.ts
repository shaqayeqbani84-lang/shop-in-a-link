export const THEME_KEYS = ["brown", "plum", "forest", "rose", "navy"] as const;
export type ThemeKey = (typeof THEME_KEYS)[number];
type T = { label: string; swatch: string; vars: Record<string, string> };
const v = (c7: string, c8: string, c9: string, k4: string, k5: string) => ({ "--cocoa-700": c7, "--cocoa-800": c8, "--cocoa-900": c9, "--clay-400": k4, "--clay-500": k5 });
/** رنگ‌بندی ویترین: متغیرهای CSS (R G B) که tailwind از آن‌ها رنگ می‌سازد. */
export const THEMES: Record<ThemeKey, T> = {
  brown: { label: "قهوه‌ای", swatch: "#47301f", vars: v("92 61 46", "71 48 31", "58 36 24", "207 150 103", "184 122 75") },
  plum: { label: "بنفش", swatch: "#46264f", vars: v("88 52 98", "70 38 82", "52 26 64", "190 130 200", "160 95 175") },
  forest: { label: "سبز", swatch: "#244830", vars: v("52 88 64", "36 70 48", "24 52 34", "120 170 120", "86 140 90") },
  rose: { label: "رز", swatch: "#642234", vars: v("122 50 66", "100 34 52", "76 22 40", "225 130 150", "200 95 120") },
  navy: { label: "سرمه‌ای", swatch: "#1e345c", vars: v("48 70 110", "30 52 92", "20 38 72", "120 150 210", "84 120 190") },
};
export const isTheme = (k: string): k is ThemeKey => (THEME_KEYS as readonly string[]).includes(k);
export const themeVars = (k: string | null | undefined): Record<string, string> => THEMES[k && isTheme(k) ? k : "brown"].vars;
