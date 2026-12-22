"use client";

export function downloadFile(filename: string, content: string, type = "text/plain;charset=utf-8"): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function copyText(content: string): Promise<void> {
  await navigator.clipboard.writeText(content);
}

export function base62(bytes = 6): string {
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const values = new Uint8Array(bytes);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(values);
  else values.forEach((_, index) => { values[index] = Math.floor(Math.random() * 256); });
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join("");
}

export function safeJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function getBasePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai";
}
