"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import type { Theme } from "@/lib/store";

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const options: Array<{ value: Theme; label: string; icon: typeof Sun }> = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];
  if (compact) {
    const next = theme === "dark" ? "light" : theme === "light" ? "system" : "dark";
    const Icon = theme === "dark" ? Sun : theme === "light" ? Monitor : Moon;
    return <button type="button" onClick={() => setTheme(next)} className="icon-button" aria-label={`Theme: ${theme}. Switch theme`}><Icon size={17} /></button>;
  }
  return (
    <div className="inline-flex rounded-xl border border-[var(--border)] p-1" role="group" aria-label="Theme">
      {options.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" onClick={() => setTheme(value)} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${theme === value ? "bg-white/10 text-text" : "text-muted hover:text-text"}`} aria-pressed={theme === value}><Icon size={14} />{label}</button>
      ))}
    </div>
  );
}
