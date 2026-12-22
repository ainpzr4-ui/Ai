"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock3, Command, Menu, Settings as SettingsIcon } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import CommandPalette from "@/components/CommandPalette";
import HistoryPanel from "@/components/HistoryPanel";
import ToastHost from "@/components/Toast";
import { getKeys } from "@/lib/keys";
import { getFirstUseDate } from "@/lib/store";
import { useHotkeys } from "@/hooks/useHotkeys";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  useHotkeys(() => setPaletteOpen(true), () => setShortcutsOpen(true));
  useEffect(() => {
    setHasKey(Boolean(getKeys().groq || getKeys().gemini));
    getFirstUseDate();
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/sw.js`).catch(() => undefined);
    const updateKeys = () => setHasKey(Boolean(getKeys().groq || getKeys().gemini));
    window.addEventListener("ainpzr:keys-updated", updateKeys);
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setPaletteOpen(false); setHistoryOpen(false); setShortcutsOpen(false); setMenuOpen(false); }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => { window.removeEventListener("keydown", handleShortcut); window.removeEventListener("ainpzr:keys-updated", updateKeys); };
  }, []);
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}><Menu size={20} /></button>
            <Link href="/" className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface)]"><Logo className="h-8 w-8" /></span><span className="text-lg font-bold tracking-tight text-text">Ainpzr<span className="aurora-text">™</span></span></Link>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Open command palette" className="icon-button hidden sm:inline-flex"><Command size={15} /><span className="text-xs text-muted">K</span></button>
            <button type="button" onClick={() => setHistoryOpen(true)} aria-label="Open generation history" className="icon-button"><Clock3 size={17} /></button>
            <ThemeToggle compact />
            <span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold sm:inline-flex ${hasKey ? "border-mint/25 bg-mint/10 text-mint" : "border-amber-400/25 bg-amber-400/10 text-amber-300"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{hasKey ? "Connected" : "Demo"}</span>
            <Link href="/settings" aria-label="Open settings" className="icon-button"><SettingsIcon size={17} /></Link>
          </div>
        </div>
      </header>
      {menuOpen && <Sidebar mobile onNavigate={() => setMenuOpen(false)} />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <HistoryPanel open={historyOpen} onClose={() => setHistoryOpen(false)} />
      {shortcutsOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="shortcuts-heading" onMouseDown={(event)=>{if(event.target===event.currentTarget)setShortcutsOpen(false);}}>
          <section className="glass w-full max-w-md rounded-2xl p-6"><h2 id="shortcuts-heading" className="text-xl font-semibold text-text">Keyboard shortcuts</h2><div className="mt-4 grid gap-2 text-sm">{[["Command palette","Ctrl / ⌘ + K"],["Code module","G then C"],["Video module","G then V"],["Close","Esc"]].map(([name,key])=><div key={name} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2"><span className="text-muted">{name}</span><kbd className="rounded border border-[var(--border)] px-2 py-1 text-xs text-text">{key}</kbd></div>)}</div><button type="button" onClick={()=>setShortcutsOpen(false)} className="btn-primary mt-5 w-full">Close</button></section>
        </div>
      )}
      <ToastHost />
    </>
  );
}
