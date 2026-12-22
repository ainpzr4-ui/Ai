"use client";

import { getKey } from "@/lib/keys";
import { streamGroq } from "@/lib/stream";
import { geminiStream } from "@/lib/gemini";
import { getSystemPrompt, type GenerateOptions, type ModuleId } from "@/lib/prompt";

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

export async function* demoStream(module: ModuleId, prompt: string, options: GenerateOptions): AsyncGenerator<string> {
  const text = await demoResult(module, prompt, options);
  for (let index = 0; index < text.length; index += 24) {
    const chunk = text.slice(index, index + 24);
    await new Promise((resolve) => window.setTimeout(resolve, 18));
    yield chunk;
  }
}

async function demoResult(module: ModuleId, rawPrompt: string, options: GenerateOptions): Promise<string> {
  const subject = rawPrompt.trim() || "your idea";
  switch (module) {
    case "code":
      return `// ${subject}\nexport default function App() {\n  return (\n    <main>\n      <h1>${subject.replace(/[<>]/g, "")}</h1>\n      <p>Your project starts here.</p>\n    </main>\n  );\n}`;
    case "video":
      return `VIDEO PACKAGE — ${subject}\n\nSCENE BREAKDOWN\n| Time | Visual | Voiceover |\n| 00:00–00:04 | Establishing shot | Every great story starts with a question. |\n| 00:04–00:10 | Close-ups illustrating ${subject} | Today, we make ${subject} simple. |\n| 00:10–00:15 | Clear conclusion | Try one idea today. |\n\nVOICEOVER (${options.language ?? "English"})\nEvery great story starts with a question. Today, we make ${subject} simple and actionable.\n\nSUBTITLES (.SRT)\n1\n00:00:00,000 --> 00:00:04,000\nEvery great story starts with a question.\n\n2\n00:00:04,000 --> 00:00:10,000\nToday, we make ${subject} simple and actionable.`;
    case "image":
      return `${options.style ?? "Editorial"} ${subject}, ${options.aspectRatio ?? "1:1"} composition, premium art direction, cinematic lighting, refined palette, tactile detail, clean negative space`;
    case "copy":
      return `${subject}: A clearer way to move forward\n\nDiscover a thoughtful approach to ${subject}. Start with what matters, make practical choices, and build momentum you can see.\n\n${options.tone ?? "Professional"} tone · ${options.language ?? "English"} · ${options.mode ?? "Blog"}`;
    case "social":
      return `TITLE\n${subject} — the simple guide\n\nCAPTION\nA fresh perspective on ${subject} ✨ Save this for later and share it with someone who would find it useful.\n\nHASHTAGS\n      #${subject.split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "Ideas"} #CreatorTips #Ainpzr`;
    case "affiliate":
      return `Campaign brief for: ${subject}\n\nLead with a genuine benefit, explain who this is for, and include a clear affiliate disclosure. Use UTM source, medium, and campaign parameters to measure results.`;
    case "store":
      return `Product concept: ${subject}\n\nDeliverable: a practical downloadable guide or template.\nValue: help customers move from idea to action with a clear, reusable resource.\nListing: “A practical, ready-to-use resource for ${subject}.”`;
    case "voice":
      return `VOICE SCRIPT\nWelcome. In this episode, we're exploring ${subject}. Let's make it practical, approachable, and easy to put into action.\n\nBACKGROUND MUSIC DIRECTION\nWarm ambient piano, gentle textures, soft pulse, calm and optimistic.\n\nPODCAST OUTLINE\n1. Welcome\n2. Explain the core idea\n3. Share one example\n4. Recap and close`;
  }
}

export async function* streamContent(
  module: ModuleId,
  prompt: string,
  options: GenerateOptions,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const groqKey = getKey("groq");
  const geminiKey = getKey("gemini");
  const preferred = options.provider === "Gemini" ? "gemini" : options.provider === "Groq" ? "groq" : "";
  const system = getSystemPrompt(module, options);

  if (!groqKey && !geminiKey) {
    yield* demoStream(module, prompt, options);
    return;
  }

  if (preferred === "gemini" && geminiKey) {
    yield* geminiStream(system, prompt, signal);
    return;
  }

  if (groqKey) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const model = attempt === 0 ? "llama-3.3-70b-versatile" : "llama-3.1-8b-instant";
        yield* streamGroq(groqKey, [{ role: "system", content: system }, { role: "user", content: prompt }], model, signal);
        return;
      } catch (error) {
        if (signal?.aborted) throw error;
        const message = error instanceof Error ? error.message : "";
        const retryable = /\((429|5\d\d)\)/.test(message);
        if (!retryable || attempt === 2) break;
        await new Promise((resolve) => window.setTimeout(resolve, 400 * (2 ** attempt)));
      }
    }
  }

  if (geminiKey) {
    yield* geminiStream(system, prompt, signal);
    return;
  }
  throw new Error("The AI provider request failed. Review your key in Settings and try again.");
}
