"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { getHistory } from "@/lib/store";

const destinations = [
  { title: "Dashboard", href: "/" },
  { title: "AI Code Builder", href: "/modules/code" },
  { title: "AI Video Engine", href: "/modules/video" },
  { title: "AI Image & Design", href: "/modules/image" },
  { title: "AI Copywriter", href: "/modules/copy" },
  { title: "Social Media Auto-Poster", href: "/modules/social" },
  { title: "Affiliate Link Manager", href: "/modules/affiliate" },
  { title: "Digital Product Store", href: "/modules/store" },
  { title: "Voice & Music Studio", href: "/modules/voice" },
  { title: "Settings", href: "/settings" },
];

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState(getHistory);
  useEffect(() => { if (open) setHistory(getHistory()); }, [open]);
  const filtered = useMemo(() => destinations.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())), [query]);
  useEffect(() => { if (open) setQuery(""); }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[65] flex items-start justify-center bg-black/70 p-4 pt-[15vh] backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-label="Command palette" className="glass w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search size={18} className="text-cyan-300" />
          <input autoFocus aria-label="Search modules" placeholder="Search modules…" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") onClose(); }} className="h-14 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
          <button type="button" onClick={onClose} aria-label="Close command palette" className="text-slate-400"><X size={17} /></button>
        </div>
        <nav className="max-h-80 overflow-y-auto p-2" aria-label="Search results">
          {filtered.map((item) => <Link key={item.href} onClick={onClose} href={item.href} className="block rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-cyan-300/10 hover:text-white">{item.title}<span className="float-right text-xs text-slate-600">{item.href}</span></Link>)}
          {filtered.length === 0 && <p className="px-3 py-8 text-center text-sm text-slate-500">No matching pages.</p>}
        </nav>
        <p className="border-t border-white/[0.07] px-4 py-2 text-[11px] text-slate-600">Press Ctrl/⌘ K to open · Esc to close</p>
      </section>
    </div>
  );
}
