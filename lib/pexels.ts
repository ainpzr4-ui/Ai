"use client";

import { getKey } from "@/lib/keys";

export async function searchPexels(query: string): Promise<string | null> {
  const key = getKey("pexels");
  if (!key) return null;
  const response = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1`, {
    headers: { Authorization: key },
  });
  if (!response.ok) throw new Error(`Pexels request failed (${response.status}). Check your key and try again.`);
  const data = await response.json() as { photos?: Array<{ src?: { large2x?: string; large?: string } }> };
  return data.photos?.[0]?.src?.large2x ?? data.photos?.[0]?.src?.large ?? null;
}
