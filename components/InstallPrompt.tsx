"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const DISMISSED_KEY = "ainpzr:install-dismissed:v1";

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISSED_KEY) === "true");
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    const result = await installEvent.userChoice;
    if (result.outcome === "accepted") setInstallEvent(null);
  }

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, "true");
    setDismissed(true);
  }

  if (!installEvent || dismissed) return null;
  return (
    <aside className="fixed bottom-4 left-4 z-[54] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-violet-300/20 bg-[var(--surface)] p-3 shadow-xl" aria-label="Install Ainpzr">
      <Download size={17} className="shrink-0 text-violet-300" />
      <span className="text-xs text-text">Install Ainpzr for quick access.</span>
      <button type="button" onClick={() => void install()} className="text-xs font-semibold text-violet-300">Install</button>
      <button type="button" onClick={dismiss} aria-label="Dismiss install prompt" className="text-muted"><X size={15} /></button>
    </aside>
  );
}
