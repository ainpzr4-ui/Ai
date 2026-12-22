"use client";

import { useEffect, useState } from "react";
import { getTheme, resolveTheme, saveTheme, type Theme } from "@/lib/store";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    setTheme(getTheme());
  }, []);

  useEffect(() => {
    if (theme === "system") {
      const media = window.matchMedia("(prefers-color-scheme: light)");
      const apply = () => {
        document.documentElement.dataset.theme = resolveTheme("system");
        document.documentElement.style.colorScheme = resolveTheme("system");
      };
      apply();
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [theme]);

  function set(next: Theme) {
    setTheme(next);
    saveTheme(next);
  }

  return { theme, setTheme: set };
}
