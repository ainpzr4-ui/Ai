"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

export type ToastMessage = { message: string; tone?: "success" | "error" };

export function notify(message: string, tone: "success" | "error" = "success"): void {
  window.dispatchEvent(new CustomEvent<ToastMessage>("ainpzr:toast", { detail: { message, tone } }));
}

export default function ToastHost() {
  const [queue, setQueue] = useState<ToastMessage[]>([]);
  const toast = queue[0];
  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<ToastMessage>;
      setQueue((items) => [...items, custom.detail]);
    };
    window.addEventListener("ainpzr:toast", handler);
    return () => window.removeEventListener("ainpzr:toast", handler);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setQueue((items) => items.slice(1)), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  if (!toast) return null;
  return (
    <div role="status" aria-live="polite" className={`fixed bottom-5 right-5 z-[80] flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${toast.tone === "error" ? "border-rose-400/30 bg-rose-950/90 text-rose-100" : "border-emerald-400/25 bg-slate-950/95 text-slate-100"}`}>
      <CheckCircle2 size={17} className={toast.tone === "error" ? "text-rose-300" : "text-emerald-300"} />
      <span className="flex-1">{toast.message}</span>
      <button type="button" onClick={() => setQueue((items) => items.slice(1))} aria-label="Dismiss notification"><X size={15} /></button>
    </div>
  );
}
