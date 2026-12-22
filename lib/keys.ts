"use client";

export type ProviderKey = "groq" | "gemini" | "pexels";
const storageKey = "ainpzr:provider-keys";
type KeyMap = Partial<Record<ProviderKey, string>>;

function readKeys(): KeyMap {
  if (typeof window === "undefined") return {};
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return {};
    const decoded = window.atob(stored);
    const value: unknown = JSON.parse(decoded);
    return value && typeof value === "object" ? value as KeyMap : {};
  } catch {
    return {};
  }
}

export function getKey(provider: ProviderKey): string {
  return readKeys()[provider] ?? "";
}

export function getKeys(): KeyMap {
  return readKeys();
}

export function setKey(provider: ProviderKey, value: string): void {
  const keys = readKeys();
  const trimmed = value.trim();
  if (trimmed) keys[provider] = trimmed;
  else delete keys[provider];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(storageKey, window.btoa(JSON.stringify(keys)));
  }
}

export function clearKeys(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(storageKey);
}
