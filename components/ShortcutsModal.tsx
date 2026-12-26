"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const shortcuts = [
  ["Code", "G then C"], ["Video", "G then V"], ["Image", "G then I"], ["Copywriter", "G then W"],
  ["Social", "G then S"], ["Affiliate", "G then A"], ["Store", "G then P"], ["Voice", "G then M"],
  ["Command palette", "Ctrl / ⌘ + K"], ["Toggle theme", "T"], ["Close dialog", "Esc"],
];

export default function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus();
    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    window.addEventListener("keydown", trapFocus);
    return () => { window.removeEventListener("keydown", trapFocus); previous?.focus(); };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="shortcuts-heading" className="glass w-full max-w-md rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between"><h2 id="shortcuts-heading" className="text-xl font-semibold text-text">Keyboard shortcuts</h2><button type="button" onClick={onClose} aria-label="Close shortcuts" className="icon-button"><X size={17} /></button></div>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {shortcuts.map(([name, key]) => <div key={name} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2"><dt className="text-muted">{name}</dt><dd><kbd className="whitespace-nowrap rounded border border-[var(--border)] px-2 py-1 text-[11px] text-text">{key}</kbd></dd></div>)}
        </dl>
        <button type="button" onClick={onClose} className="btn-primary mt-5 w-full">Close</button>
      </section>
    </div>
  );
}
