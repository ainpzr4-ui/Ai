"use client";

import { useEffect, useRef, useState } from "react";
import { Clock3, Trash2, X } from "lucide-react";
import { getHistory, removeHistory, type HistoryItem } from "@/lib/store";
import { useFocusTrap } from "@/hooks/useFocusTrap";

export default function HistoryPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => { if (open) setHistory(getHistory()); }, [open]);
  useFocusTrap(open, dialogRef);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[64] flex justify-end bg-black/60 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside ref={dialogRef} role="dialog" aria-modal="true" aria-label="Generation history" tabIndex={-1} className="glass h-full w-full max-w-md overflow-y-auto border-l border-white/10 p-5 shadow-2xl">
        <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold text-white"><Clock3 size={18} className="text-cyan-300" />Recent generations</h2><button type="button" onClick={onClose} aria-label="Close history" className="p-2 text-slate-400"><X size={18} /></button></div>
        <p className="mt-2 text-xs text-slate-500">Your latest 50 results are stored on this device.</p>
        <div className="mt-5 space-y-3">
          {history.map((item) => <article key={item.id} className="rounded-xl border border-white/[0.08] bg-black/15 p-3">
            <div className="flex items-start justify-between gap-2"><div><p className="text-xs uppercase tracking-wider text-cyan-300">{item.module}</p><p className="mt-1 text-sm font-medium text-slate-200">{item.prompt}</p></div><button type="button" aria-label="Delete history item" onClick={() => setHistory(removeHistory(item.id))} className="p-1 text-slate-500 hover:text-rose-300"><Trash2 size={15} /></button></div>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-xs leading-5 text-slate-400">{item.result}</p>
            <p className="mt-2 text-[10px] text-slate-600">{new Date(item.createdAt).toLocaleString()}</p>
          </article>)}
          {history.length === 0 && <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">Your generation history will appear here.</div>}
        </div>
      </aside>
    </div>
  );
}
