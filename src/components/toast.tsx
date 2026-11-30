"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
type T = { id: number; kind: "success" | "error" | "info"; text: string };
const Ctx = createContext<(kind: T["kind"], text: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, set] = useState<T[]>([]);
  const push = useCallback((kind: T["kind"], text: string) => {
    const id = Date.now() + Math.random();
    set((s) => [...s, { id, kind, text }]);
    setTimeout(() => set((s) => s.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"}
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm text-white shadow-soft ${t.kind === "error" ? "bg-red-700" : t.kind === "success" ? "bg-green-700" : "bg-cocoa-800"}`}>
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
