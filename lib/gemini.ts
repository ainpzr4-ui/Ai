"use client";

import { getKey } from "@/lib/keys";
import { ProviderError } from "@/lib/stream";

export async function geminiCompletion(system: string, prompt: string): Promise<string | null> {
  const key = getKey("gemini");
  if (!key) return null;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 },
    }),
  });
  if (!response.ok) throw new Error(`Gemini request failed (${response.status}). Check your key and try again.`);
  const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const result = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
  if (!result) throw new Error("Gemini returned an empty response.");
  return result;
}

export async function* geminiStream(system: string, prompt: string, signal?: AbortSignal): AsyncGenerator<string> {
  const key = getKey("gemini");
  if (!key) throw new Error("Gemini API key is not configured.");
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 },
    }),
    signal,
  });
  if (!response.ok) throw new ProviderError(`The AI provider could not complete this request (${response.status}).`, response.status, response.headers.get("retry-after"));
  const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini returned an empty response.");
  for (let index = 0; index < text.length; index += 18) yield text.slice(index, index + 18);
}
