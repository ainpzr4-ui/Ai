import type { GenerateOptions, ModuleId } from "@/lib/prompt";

type GenerateResponse = {
  result?: string;
  module?: string;
  demo?: boolean;
  error?: string;
};

export async function generateContent(module: ModuleId, prompt: string, options: GenerateOptions) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ module, prompt, options }),
  });
  const data = (await response.json()) as GenerateResponse;
  if (!response.ok || !data.result) throw new Error(data.error ?? "Could not generate content. Please try again.");
  return { result: data.result, demo: data.demo ?? false };
}

export async function getImageUrl(prompt: string) {
  const response = await fetch("/api/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !data.url) throw new Error(data.error ?? "Could not create an image link.");
  return data.url;
}
