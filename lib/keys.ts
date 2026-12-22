"use client";

export type ProviderKey = "groq" | "gemini" | "pexels";
const storageKey = "ainpzr:provider-keys";
const obfuscationKey = "ainpzr-local-obfuscation-v1";
type KeyMap = Partial<Record<ProviderKey, string>>;

function xorText(text: string, key: string): string {
  let result = "";
  for (let index = 0; index < text.length; index += 1) {
    result += String.fromCharCode(text.charCodeAt(index) ^ key.charCodeAt(index % key.length));
  }
  return result;
}

function encode(value: unknown): string {
  return window.btoa(unescape(encodeURIComponent(xorText(JSON.stringify(value), obfuscationKey))));
}

function decode(stored: string): unknown {
  const decoded = decodeURIComponent(escape(window.atob(stored)));
  return JSON.parse(xorText(decoded, obfuscationKey));
}

function readKeys(): KeyMap {
  if (typeof window === "undefined") return {};
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return {};
    const value: unknown = decode(stored);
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
    window.localStorage.setItem(storageKey, encode(keys));
  }
}

export function clearKeys(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(storageKey);
}
