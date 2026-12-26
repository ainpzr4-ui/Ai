"use client";

import { useEffect } from "react";
import { getTheme, resolveTheme, saveTheme } from "@/lib/store";

export function useHotkeys(onPalette: () => void, onShortcuts: () => void) {
  useEffect(() => {
    let gPressed = false;
    let gTimeout = 0;
    function handle(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onPalette();
      } else if (!typing && event.key === "?") {
        event.preventDefault();
        onShortcuts();
      } else if (!typing && event.key.toLowerCase() === "t") {
        const theme = resolveTheme(getTheme());
        saveTheme(theme === "dark" ? "light" : "dark");
      } else if (!typing && event.key.toLowerCase() === "g") {
        gPressed = true;
        window.clearTimeout(gTimeout);
        gTimeout = window.setTimeout(() => { gPressed = false; }, 900);
      } else if (!typing && gPressed && event.key.toLowerCase() === "c") {
        gPressed = false;
        window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/modules/code`);
      } else if (!typing && gPressed && event.key.toLowerCase() === "v") {
        gPressed = false;
        window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/modules/video`);
      } else if (!typing && gPressed && ["i", "w", "s", "a", "p", "m"].includes(event.key.toLowerCase())) {
        const modules: Record<string, string> = { i: "image", w: "copy", s: "social", a: "affiliate", p: "store", m: "voice" };
        gPressed = false;
        window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/modules/${modules[event.key.toLowerCase()]}`);
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [onPalette, onShortcuts]);
}
