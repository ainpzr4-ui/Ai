"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Clock3, Command, Download, KeyRound, Menu, Moon, Sun, Upload } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Logo from "@/components/Logo";
import SettingsModal from "@/components/SettingsModal";
import CommandPalette from "@/components/CommandPalette";
import HistoryPanel from "@/components/HistoryPanel";
import ToastHost, { notify } from "@/components/Toast";
import { getKeys } from "@/lib/keys";
import { exportUserData, getFirstUseDate, getTheme, importUserData, saveTheme } from "@/lib/store";
import { downloadFile } from "@/lib/utils";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [hasKey, setHasKey] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const activeTheme = getTheme();
    setTheme(activeTheme);
    document.documentElement.dataset.theme = activeTheme;
    setHasKey(Boolean(getKeys().groq || getKeys().gemini));
    getFirstUseDate();
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/sw.js`).catch(() => undefined);
    const updateKeys = () => setHasKey(Boolean(getKeys().groq || getKeys().gemini));
    window.addEventListener("ainpzr:keys-updated", updateKeys);
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPaletteOpen((open) => !open); }
      if (event.key === "Escape") { setPaletteOpen(false); setHistoryOpen(false); setSettingsOpen(false); }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => { window.removeEventListener("keydown", handleShortcut); window.removeEventListener("ainpzr:keys-updated", updateKeys); };
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  }
  function exportData() {
    downloadFile("ainpzr-backup.json", JSON.stringify(exportUserData(), null, 2), "application/json");
    notify("Workspace backup downloaded. API keys are excluded.");
  }
  async function importData(file: File | undefined) {
    if (!file) return;
    try {
      importUserData(JSON.parse(await file.text()) as unknown);
      notify("Workspace backup imported.");
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Could not import that backup.", "error");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}><Menu size={20} /></button>
            <Link href="/" className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-amber-400 text-ink shadow-glow"><Logo className="h-7 w-7" /></span><span className="text-lg font-bold tracking-tight text-white">Ainpzr<span className="gradient-text">™</span></span></Link>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Search modules (Ctrl K)" className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 px-2.5 text-xs text-slate-400 hover:bg-white/5 sm:px-3"><Command size={14} /><span className="hidden sm:inline">Search</span><kbd className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[10px] sm:inline">Ctrl K</kbd></button>
            <button type="button" onClick={() => setHistoryOpen(true)} aria-label="Open generation history" className="rounded-lg p-2 text-slate-300 hover:bg-white/5"><Clock3 size={17} /></button>
            <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} className="rounded-lg p-2 text-slate-300 hover:bg-white/5">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
            <span className={`hidden items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${hasKey ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200" : "border-amber-300/20 bg-amber-300/10 text-amber-200"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{hasKey ? "Connected" : "Demo Mode"}</span>
            <button type="button" onClick={() => setSettingsOpen(true)} aria-label="Open API key settings" className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/15 bg-cyan-300/[0.06] px-2.5 py-2 text-xs font-medium text-cyan-100 hover:bg-cyan-300/10"><KeyRound size={14} /><span className="hidden sm:inline">Keys</span></button>
          </div>
        </div>
      </header>
      {menuOpen && <Sidebar mobile onNavigate={() => setMenuOpen(false)} />}
      <div className="fixed bottom-4 left-4 z-40 hidden gap-2 lg:flex">
        <button type="button" aria-label="Export workspace backup" title="Export backup" onClick={exportData} className="rounded-lg border border-white/10 bg-[#0b1220]/90 p-2.5 text-slate-400 shadow-lg hover:text-white"><Download size={15} /></button>
        <button type="button" aria-label="Import workspace backup" title="Import backup" onClick={() => importRef.current?.click()} className="rounded-lg border border-white/10 bg-[#0b1220]/90 p-2.5 text-slate-400 shadow-lg hover:text-white"><Upload size={15} /></button>
        <input ref={importRef} className="hidden" type="file" accept="application/json,.json" aria-label="Choose a workspace backup" onChange={(event) => void importData(event.target.files?.[0])} />
      </div>
      <SettingsModal open={settingsOpen} onClose={() => { setSettingsOpen(false); window.dispatchEvent(new Event("ainpzr:keys-updated")); }} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <HistoryPanel open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ToastHost />
    </>
  );
}
