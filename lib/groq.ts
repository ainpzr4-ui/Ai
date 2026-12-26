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
    case "code": {
      const language = options.language ?? "TypeScript";
      if (language === "Python") return `# ${subject}\n\ndef main() -> None:\n    print("Hello from ${subject.replace(/["\\]/g, "")}")\n\n\nif __name__ == "__main__":\n    main()\n\nExplain\nThis runnable Python entry point demonstrates the requested idea. Replace the print statement with your implementation.\n\nTests\nassert callable(main)`;
      if (language === "Bash") return `#!/usr/bin/env bash\nset -euo pipefail\n\nprintf 'Working on: ${subject.replace(/["\\]/g, "")}\\n'\n\nExplain\nThis script provides a safe Bash starting point with strict error handling.\n\nTests\nbash -n ./ainpzr-script.sh`;
      if (language === "SQL") return `-- ${subject}\nSELECT\n  id,\n  title,\n  created_at\nFROM records\nWHERE status = 'active'\nORDER BY created_at DESC\nLIMIT 20;\n\nExplain\nThis query uses a focused projection and deterministic ordering.\n\nTests\n-- Verify one row per id and the intended active-status filter.`;
      if (language === "HTML/CSS") return `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8\">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>${subject}</title>\n    <style>body{margin:0;font-family:system-ui;background:#f8fafc;color:#0f172a}.hero{min-height:100vh;display:grid;place-items:center;text-align:center;padding:2rem}</style>\n  </head>\n  <body><main class="hero"><section><h1>${subject}</h1><p>A polished starting point for your idea.</p></section></main></body>\n</html>\n\nExplain\nA dependency-free responsive HTML/CSS demo.\n\nTests\nOpen in an iframe, resize to 360px, and verify the hero remains readable.`;
      return `// ${subject}\nexport default function App() {\n  const title = ${JSON.stringify(subject)};\n\n  return (\n    <main className=\"min-h-screen grid place-items-center bg-slate-950 text-white\">\n      <section className=\"text-center\">\n        <h1 className=\"text-4xl font-bold\">{title}</h1>\n        <p className=\"mt-3 text-slate-300\">A polished ${language} starting point.</p>\n      </section>\n    </main>\n  );\n}\n\nExplain\nThis component presents the requested idea in a responsive full-screen layout.\n\nTests\nRender the component and verify the title appears and the layout remains readable at mobile and desktop widths.`;
    }
    case "video": {
      const duration = Math.max(15, Number(options.duration ?? 15));
      const seconds = (n: number) => `00:00:${String(n).padStart(2, "0")}`;
      const safeEnd = Math.min(duration, 15);
      return `# HOOK OPTIONS\n1. “What if ${subject} could change in 15 seconds?”\n2. “Three truths about ${subject} you probably missed.”\n3. “Stop doing ${subject} the hard way.”\n\n# SCENE TABLE\n| Time | Visual | Voiceover | B-roll keywords |\n| ${seconds(0)}–${seconds(3)} | Fast reveal of the central problem | What if this could be simpler? | curiosity, close-up, reveal |\n| ${seconds(3)}–${seconds(8)} | Three quick proof shots | Today, we turn ${subject} into clear action. | hands, process, detail |\n| ${seconds(8)}–${seconds(safeEnd)} | On-screen summary and strong close | Try it once, remember the result, share what you learned. | result, success, call to action |\n\n# VOICEOVER SCRIPT\nWhat if ${subject} could become simpler? [pause 0.5s] Today, we turn the idea into clear action. [pause 0.5s] Try it once, remember the result, and share what you learned.\n\n# PEXELS KEYWORDS\n${subject}, workflow, close-up, hands, success\n\n# SRT SUBTITLES\n1\n00:00:00,000 --> 00:00:03,000\nWhat if this could be simpler?\n\n2\n00:00:03,000 --> 00:00:08,000\nToday, we turn ${subject} into clear action.\n\n3\n00:00:08,000 --> 00:${duration >= 60 ? "01" : "00"}:${String(Math.min(duration, duration >= 60 ? 15 : safeEnd)).padStart(2, "0")},000\nTry it once, remember the result, and share what you learned.\n\n# THUMBNAIL PROMPT\nBold ${subject} close-up, expressive focal point, high contrast, clean 16:9 composition, readable negative space, premium YouTube thumbnail art\n\n# TITLE, DESCRIPTION, AND HASHTAGS\n## Title\n${subject}: the Simple 15-Second Guide\n\n## Description\nA practical visual guide to ${subject}, designed for fast understanding and immediate action.\n\n## Hashtags\n#${subject.split(/\\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "Ideas"} #Shorts #HowTo`;
    }
    case "image":
      return `${options.style ?? "Editorial"} ${subject}, ${options.aspectRatio ?? "1:1"} composition, premium art direction, cinematic lighting, refined palette, tactile detail, clean negative space, negative prompt: ${options.negativePrompt ?? "blurry, distorted, watermark"}`;
    case "copy": {
      const mode = options.mode ?? "Blog";
      if (mode === "SEO Article") return `# ${subject}: a Complete Guide\n\n# KEYWORDS\n${subject}, practical guide, helpful tips\n\n# META\n${subject}: a practical, complete guide for ${options.audience ?? "your audience"}.\n\n## H2 What is ${subject}?\n${subject} starts with a clear understanding of the goal, the audience, and the next practical step.\n\n## H2 Why it matters\nA focused approach helps readers save time, avoid avoidable mistakes, and make confident decisions.\n\n### H3 A simple starting framework\nIdentify the outcome, choose the smallest useful action, and repeat with a clear measure of progress.\n\n## H2 Get started today\nStart with one practical change, document the result, and refine from real feedback.`;
      if (mode === "Ad") return `# Facebook Ad\n## Headline\nMake ${subject} simpler\n## Primary text\nDiscover a practical, focused way to move forward with ${subject}. Built for ${options.audience ?? "people ready to take action"}.\n## CTA\nLearn more\n\n# Google Ad\n## Headline\n${subject} — A Better Way Forward\n## Description\nClear, practical guidance for ${subject}. Take the next step with confidence.\n## CTA\nGet started`;
      if (mode === "Email") return `# Subject\nA practical next step for ${subject}\n\n# Preview text\nOne clear idea you can use today.\n\n# Email\nHi there,\n\n${subject} becomes easier when you focus on the smallest useful step. Here is a simple way to begin: choose one priority, remove an unnecessary step, and measure the first result.\n\n[Start now]\n\nBest,\nThe Ainpzr team`;
      if (mode === "Social Caption") return `# Hook\nThe smarter way to approach ${subject}.\n\n# Caption\nA fresh perspective on ${subject} — focused, practical, and easy to put to work today. Save this for later and share it with someone who could use the reminder.\n\n# CTA\nTry it today.\n\n# Hashtags\n#${subject.split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "Ideas"} #CreatorTips #Ainpzr`;
      return `# ${subject}: A clearer way forward\n\n## H2 Start with what matters\nDiscover a thoughtful approach to ${subject}. Designed to make the next step easier, more focused, and genuinely useful.\n\n## H2 A practical framework\nBuild momentum with practical choices: define the goal, choose the smallest useful action, and improve with each result.\n\n## H2 Take the next step\nTurn ${subject} into progress you can measure today.`;
    }
    case "social": {
      const tag = `#${subject.split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "Ideas"}`;
      if (options.mode === "youtube") return `TITLE\n${subject.slice(0, 85)}: a practical guide\n\nDESCRIPTION\nExplore ${subject} with a clear, useful walkthrough. Save this video and share your questions below.\n\nTAGS\n${tag.slice(1)}, creator tips, practical guide\n\nTHUMBNAIL PROMPT\nExpressive close-up representing ${subject}, bold subject separation, high contrast, warm key light, clear negative space for title, polished YouTube thumbnail, 16:9\n\nCHAPTERS\n00:00 Introduction\n00:35 The core idea\n02:10 Practical steps\n04:00 Key takeaways`;
      if (options.mode === "instagram") return `CAPTION\nA fresh perspective on ${subject}. Save this for later and share it with someone who would find it useful.\n\nHASHTAGS\n${tag} #CreatorTips #LearnSomething\n\nREEL SCRIPT\n0–2s: Open with a surprising question about ${subject}.\n2–7s: Show one concrete step with a close-up demo.\n7–12s: Reveal the result and invite viewers to save the tip.`;
      if (options.mode === "x-thread") return `1/ ${subject}: one practical idea worth trying today.\n\n2/ Start with the smallest useful step. Keep it simple, observe what changes, and build from there.\n\n3/ The key is consistency over complexity. Save this thread and share your best tip.`;
      if (options.mode === "linkedin") return `A practical perspective on ${subject}:\n\nProgress rarely comes from adding complexity. Start with one clear outcome, choose a repeatable next step, and learn from the result.\n\nWhat has helped you make progress? ${tag} #ProfessionalGrowth`;
      return `A useful idea for anyone exploring ${subject}: start small, focus on one practical improvement, and share what you learn.\n\nSave this post for later and tell us what you would add.\n\n${tag} #CreatorTips`;
    }
    case "affiliate":
      return `Campaign brief for: ${subject}\n\nLead with a genuine benefit, explain who this is for, and include a clear affiliate disclosure. Use UTM source, medium, and campaign parameters to measure results.`;
    case "store":
      if (options.mode === "ideas") {
        const currency = options.currency === "INR" ? "₹" : "$";
        return `1. ${subject} Prompt Bundle — Prompt Bundle\nAudience: independent creators\nOutcome: faster, more consistent first drafts\nIncludes: 40 prompts, quick-start guide, example outputs\nSuggested price: ${currency}${options.currency === "INR" ? "799" : "19"}\n\n2. ${subject} Planning Kit — Template\nAudience: solo founders\nOutcome: plan a focused four-week launch\nIncludes: editable planning sheets, weekly review, launch checklist\nSuggested price: ${currency}${options.currency === "INR" ? "999" : "24"}\n\n3. ${subject} Field Guide — E-book\nAudience: beginners\nOutcome: understand the fundamentals and take a first step\nIncludes: concise chapters, worked examples, resource list\nSuggested price: ${currency}${options.currency === "INR" ? "499" : "14"}\n\n4. ${subject} Quality Checklist — Checklist\nAudience: small teams\nOutcome: review work consistently before publishing\nIncludes: printable checklist, scoring rubric, review notes\nSuggested price: ${currency}${options.currency === "INR" ? "299" : "9"}\n\n5. ${subject} Workspace — Notion Template\nAudience: busy professionals\nOutcome: keep projects and recurring workflows organized\nIncludes: project board, linked notes, weekly dashboard\nSuggested price: ${currency}${options.currency === "INR" ? "699" : "17"}`;
      }
      return `Product concept: ${subject}\n\nDeliverable: a practical downloadable guide or template.\nValue: help customers move from idea to action with a clear, reusable resource.\nListing: “A practical, ready-to-use resource for ${subject}.”`;
    case "voice":
      if (options.mode === "hooks") return `1. What if one small change could make ${subject} easier?\n2. Before you spend another minute on ${subject}, try this.\n3. Here is the part of ${subject} most people miss.\n4. I used to overcomplicate ${subject}; this helped me simplify it.\n5. If ${subject} feels overwhelming, start with this one step.`;
      if (options.mode === "music") return `MUSIC DIRECTION — ${options.mood ?? "Warm and optimistic"} ${options.genre ?? "ambient"} bed at ${options.bpm ?? "90"} BPM.\n\nUse ${options.instruments ?? "soft piano and warm pads"} with a restrained opening, gentle pulse under narration, and a subtle lift between sections. Keep speech frequencies clear, avoid vocals, and resolve with a soft tail.`;
      if (options.mode === "outline") return `INTRO\nWelcome listeners, introduce ${subject}, and set one clear expectation for the episode.\n\nSEGMENT 1 — The context\nExplain the current challenge and why it matters.\n\nSEGMENT 2 — The core approach\nBreak the key idea into practical steps.\n\nSEGMENT 3 — A real-world example\nWalk through a useful scenario and what to learn from it.\n\nOUTRO\nRecap the takeaway, invite reflection, and preview the next episode.\n\nQUESTIONS\n1. What first drew you to ${subject}?\n2. What misconception do people often have about it?\n3. Which early experiment taught you the most?\n4. What practical step can listeners try this week?\n5. How do you know when your approach is working?`;
      return `VOICE SCRIPT\nWelcome. In this episode, we're exploring ${subject}. Let's make it practical, approachable, and easy to put into action.\n\nBACKGROUND MUSIC DIRECTION\nWarm ambient piano, gentle textures, soft pulse, calm and optimistic.\n\nPODCAST OUTLINE\n1. Welcome\n2. Explain the core idea\n3. Share one example\n4. Recap and close`;
  }
}

export async function* streamContent(
  module: ModuleId,
  prompt: string,
  options: GenerateOptions,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  if (options.provider === "Demo") {
    yield* demoStream(module, prompt, options);
    return;
  }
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
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const model = attempt === 0 ? "llama-3.3-70b-versatile" : "llama-3.1-8b-instant";
        yield* streamGroq(groqKey, [{ role: "system", content: system }, { role: "user", content: prompt }], model, signal);
        return;
      } catch (error) {
        lastError = error;
        if (signal?.aborted) throw error;
        const message = error instanceof Error ? error.message : "";
        const retryable = /\((429|5\d\d)\)/.test(message);
        if (!retryable || attempt === 2) break;
        await new Promise((resolve) => window.setTimeout(resolve, 400 * (2 ** attempt)));
      }
    }
    if (!geminiKey && lastError) throw lastError;
  }

  if (geminiKey) {
    yield* geminiStream(system, prompt, signal);
    return;
  }
  throw new Error("The AI provider request failed. Review your key in Settings and try again.");
}
