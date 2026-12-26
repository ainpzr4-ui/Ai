"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { Download, Search, X } from "lucide-react";
import { getHistory, type HistoryItem } from "@/lib/store";
import { exportUserData, saveTheme, getTheme, resolveTheme } from "@/lib/store";
import { downloadFile } from "@/lib/utils";
import { notify } from "@/components/Toast";

type PaletteItem = { id: string; title: string; detail: string; kind: "page" | "history" | "action"; href?: string; run?: () => void };
const recentKey = "ainpzr:recent-commands";
const destinations: PaletteItem[] = [
  { id: "home", title: "Dashboard", detail: "/", kind: "page", href: "/" },
  { id: "code", title: "AI Code Builder", detail: "/modules/code", kind: "page", href: "/modules/code" },
  { id: "video", title: "AI Video Engine", detail: "/modules/video", kind: "page", href: "/modules/video" },
  { id: "image", title: "AI Image & Design", detail: "/modules/image", kind: "page", href: "/modules/image" },
  { id: "copy", title: "AI Copywriter", detail: "/modules/copy", kind: "page", href: "/modules/copy" },
  { id: "social", title: "Social Media Auto-Poster", detail: "/modules/social", kind: "page", href: "/modules/social" },
  { id: "affiliate", title: "Affiliate Link Manager", detail: "/modules/affiliate", kind: "page", href: "/modules/affiliate" },
  { id: "store", title: "Digital Product Store", detail: "/modules/store", kind: "page", href: "/modules/store" },
  { id: "voice", title: "Voice & Music Studio", detail: "/modules/voice", kind: "page", href: "/modules/voice" },
  { id: "settings", title: "Settings", detail: "/settings", kind: "page", href: "/settings" },
  { id: "privacy", title: "Privacy", detail: "/privacy", kind: "page", href: "/privacy" },
  { id: "terms", title: "Terms", detail: "/terms", kind: "page", href: "/terms" },
];

function fuzzyScore(text: string, query: string): number | null {
  const haystack = text.toLowerCase();
  const needle = query.toLowerCase().trim();
  if (!needle) return 0;
  let cursor = 0;
  let score = 0;
  let previous = -2;
  for (const character of needle) {
    const index = haystack.indexOf(character, cursor);
    if (index < 0) return null;
    score += index - cursor + (index === previous + 1 ? -2 : 0);
    previous = index;
    cursor = index + 1;
  }
  return score;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const positions = new Set<number>();
  let cursor = 0;
  for (const character of query.toLowerCase().trim()) {
    const index = text.toLowerCase().indexOf(character, cursor);
    if (index < 0) break;
    positions.add(index);
    cursor = index + 1;
  }
  return <>{[...text].map((character, index) => positions.has(index) ? <mark key={index} className="rounded bg-violet-400/25 text-violet-100">{character}</mark> : <span key={index}>{character}</span>)}</>;
}

function readRecent(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(recentKey) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, 5) : [];
  } catch { return []; }
}

function saveRecent(id: string) {
  localStorage.setItem(recentKey, JSON.stringify([id, ...readRecent().filter((entry) => entry !== id)].slice(0, 5)));
}

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [moduleFilter, setModuleFilter] = useState("all");
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLElement>(null);

  const actions: PaletteItem[] = useMemo(() => [
    { id: "theme", title: "Toggle theme", detail: "Switch dark and light appearance", kind: "action", run: () => { const current = resolveTheme(getTheme()); saveTheme(current === "dark" ? "light" : "dark"); } },
    { id: "backup", title: "Export backup", detail: "Download local workspace JSON", kind: "action", run: () => { downloadFile("ainpzr-backup.json", JSON.stringify(exportUserData(), null, 2), "application/json"); notify("Workspace backup exported."); } },
    { id: "clear-history", title: "Clear history", detail: "Remove saved generation history", kind: "action", run: () => { localStorage.removeItem("ainpzr:generation-history"); setHistory([]); notify("Generation history cleared."); } },
    { id: "open-settings", title: "Open settings", detail: "/settings", kind: "page", href: "/settings" },
    { id: "replay-tour", title: "Replay tour", detail: "Start the Ainpzr quick tour", kind: "action", run: () => {
      onClose();
      if (window.location.pathname.includes("/modules/")) {
        localStorage.removeItem("ainpzr:onboarding:v1");
        window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/`);
      } else {
        window.dispatchEvent(new Event("ainpzr:onboarding-replay"));
      }
    } },
  ], [onClose]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHistory(getHistory().slice(0, 50));
    setRecent(readRecent());
    setActive(0);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.querySelector<HTMLElement>("input")?.focus();
    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    window.addEventListener("keydown", trapFocus);
    return () => { window.removeEventListener("keydown", trapFocus); previous?.focus(); };
  }, [open]);

  const historyItems: PaletteItem[] = history
    .filter((item) => moduleFilter === "all" || item.module === moduleFilter)
    .map((item) => ({ id: `history:${item.id}`, title: item.prompt || "Untitled generation", detail: `${item.module} · ${new Date(item.createdAt).toLocaleDateString()}`, kind: "history", href: `/modules/${item.module}` }));
  const allItems = [...destinations, ...actions, ...historyItems];
  const results = useMemo(() => allItems
    .map((item) => ({ item, score: fuzzyScore(`${item.title} ${item.detail}`, query) }))
    .filter((entry): entry is { item: PaletteItem; score: number } => entry.score !== null)
    .sort((a, b) => a.score - b.score)
    .map(({ item }) => item), [allItems, query]);
  const recentItems = recent.map((id) => allItems.find((item) => item.id === id)).filter((item): item is PaletteItem => Boolean(item));
  const visibleItems = query.trim() ? results : [...recentItems, ...destinations, ...actions].filter((item, index, list) => list.findIndex((entry) => entry.id === item.id) === index);
  const activeItem = visibleItems[active];

  function choose(item: PaletteItem) {
    saveRecent(item.id);
    if (item.run) item.run();
    onClose();
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { onClose(); return; }
    if (event.key === "ArrowDown") { event.preventDefault(); setActive((index) => (index + 1) % Math.max(visibleItems.length, 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActive((index) => (index - 1 + visibleItems.length) % Math.max(visibleItems.length, 1)); }
    if (event.key === "Enter" && activeItem) {
      event.preventDefault();
      if (activeItem.href) { saveRecent(activeItem.id); onClose(); window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}${activeItem.href === "/" ? "/" : `${activeItem.href}/`}`); }
      else choose(activeItem);
    }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[65] flex items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-label="Command palette" className="glass w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search size={18} className="text-cyan-300" />
          <input aria-label="Search pages, history, and actions" placeholder="Search pages, history, and actions…" value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); }} onKeyDown={handleKeyDown} className="h-14 min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted" />
          <select aria-label="Filter history by module" value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)} className="max-w-28 bg-transparent text-xs text-muted">
            <option value="all">All history</option>{["code", "video", "image", "copy", "social", "affiliate", "store", "voice"].map((module) => <option key={module} value={module}>{module}</option>)}
          </select>
          <button type="button" onClick={onClose} aria-label="Close command palette" className="text-muted"><X size={17} /></button>
        </div>
        <nav className="max-h-[55vh] overflow-y-auto p-2" aria-label="Command results">
          {!query && recentItems.length > 0 && <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Recent commands</p>}
          {visibleItems.map((item, index) => (
            <div key={item.id} className={`flex items-center rounded-lg ${active === index ? "bg-violet-400/10" : ""}`}>
              {item.href
                ? <Link href={item.href} onClick={() => { saveRecent(item.id); onClose(); }} onMouseEnter={() => setActive(index)} className="min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm text-text hover:bg-violet-400/10"><span className="block truncate"><Highlight text={item.title} query={query} /></span><span className="mt-0.5 block truncate text-xs text-muted">{item.detail}</span></Link>
                : <button type="button" onClick={() => choose(item)} onMouseEnter={() => setActive(index)} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-text hover:bg-violet-400/10"><span className="min-w-0 flex-1"><span className="block truncate"><Highlight text={item.title} query={query} /></span><span className="mt-0.5 block truncate text-xs text-muted">{item.detail}</span></span>{item.id === "backup" && <Download size={14} />}</button>}
            </div>
          ))}
          {visibleItems.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted">No matching pages, history, or actions.</p>}
        </nav>
        <p className="border-t border-white/[0.07] px-4 py-2 text-[11px] text-muted">↑ ↓ move · Enter select · Ctrl/⌘ K open · Esc close</p>
      </section>
    </div>
  );
}
