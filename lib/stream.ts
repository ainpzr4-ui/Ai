"use client";

export type StreamMessage = {
  role: "system" | "user";
  content: string;
};

export class ProviderError extends Error {
  constructor(message: string, readonly status: number, readonly retryAfter: string | null) {
    super(message);
    this.name = "ProviderError";
  }
}

export function abortError(): Error {
  return new DOMException("The generation was cancelled.", "AbortError");
}

export async function* streamGroq(
  apiKey: string,
  messages: StreamMessage[],
  model = "llama-3.3-70b-versatile",
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, stream: true, temperature: 0.7 }),
    signal,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new ProviderError(`The AI provider could not complete this request (${response.status}).${detail ? ` ${detail.slice(0, 180)}` : ""}`, response.status, response.headers.get("retry-after"));
  }
  if (!response.body) throw new Error("Groq returned no streaming response.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n");
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const line = frame.trim();
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") return;
      try {
        const parsed = JSON.parse(data) as { choices?: Array<{ delta?: { content?: string } }> };
        const token = parsed.choices?.[0]?.delta?.content;
        if (token) yield token;
      } catch {
        // Ignore malformed keep-alive frames.
      }
    }
  }
}
