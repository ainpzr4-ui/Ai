"use client";

import { useEffect } from "react";

export function useHotkeys(onPalette: () => void, onShortcuts: () => void) {
  useEffect(() => {
    let gPressed = false;
    let gTimeout = 0;
    function handle(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onPalette();
      } else if (!typing && event.key === "?") {
        event.preventDefault();
        onShortcuts();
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
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [onPalette, onShortcuts]);
}
