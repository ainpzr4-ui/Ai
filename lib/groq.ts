"use client";

import { getKey } from "@/lib/keys";

export async function groqCompletion(system: string, prompt: string): Promise<string | null> {
  const key = getKey("groq");
  if (!key) return null;
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Groq request failed (${response.status}). Check your key and try again.`);
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const result = data.choices?.[0]?.message?.content?.trim();
  if (!result) throw new Error("Groq returned an empty response.");
  return result;
}
