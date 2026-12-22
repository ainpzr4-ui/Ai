import { getSystemPrompt, type GenerateOptions, type ModuleId } from "@/lib/prompt";
import { groqCompletion } from "@/lib/groq";
import { geminiCompletion } from "@/lib/gemini";
import { searchPexels } from "@/lib/pexels";
import { getKey } from "@/lib/keys";

function demoResult(module: ModuleId, rawPrompt: string, options: GenerateOptions): string {
  const prompt = rawPrompt.trim();
  const subject = prompt || "your idea";
  switch (module) {
    case "code": {
      const language = options.language ?? "TypeScript";
      if (language === "Python") return `# ${subject}\ndef main():\n    print("Hello from ${subject.replace(/["\\]/g, "")}")\n\nif __name__ == "__main__":\n    main()`;
      if (language === "HTML") return `<!doctype html>\n<html lang="en">\n  <head><meta charset="utf-8"><title>${subject}</title></head>\n  <body><main><h1>${subject}</h1><p>Your project starts here.</p></main></body>\n</html>`;
      return `// ${subject}\nexport default function App() {\n  return (\n    <main>\n      <h1>${subject.replace(/[<>]/g, "")}</h1>\n      <p>Your project starts here.</p>\n    </main>\n  );\n}`;
    }
    case "video":
      return `VIDEO PACKAGE — ${subject}\n\nSCENE BREAKDOWN\n| Time | Visual | Voiceover |\n| 00:00–00:04 | Establishing shot of the setting | Every great story starts with a question. |\n| 00:04–00:10 | Close-ups illustrating ${subject} | Today, we make ${subject} simple and actionable. |\n| 00:10–00:15 | On-camera conclusion | Try one idea today, and build from there. |\n\nVOICEOVER (${options.language ?? "English"})\nEvery great story starts with a question. Today, we make ${subject} simple and actionable. Try one idea today, and build from there.\n\nPEXELS SEARCH KEYWORDS\n${subject.split(/\s+/).slice(0, 5).join(", ")}, cinematic establishing shot, creative process, close-up detail\n\nSUBTITLES (.SRT)\n1\n00:00:00,000 --> 00:00:04,000\nEvery great story starts with a question.\n\n2\n00:00:04,000 --> 00:00:10,000\nToday, we make ${subject} simple and actionable.\n\n3\n00:00:10,000 --> 00:00:15,000\nTry one idea today, and build from there.`;
    case "image":
      return `${options.style ?? "Editorial"} ${subject}, ${options.aspectRatio ?? "1:1"} composition, intentional focal point, refined color palette, cinematic soft key light with subtle rim lighting, tactile materials, premium art direction, nuanced detail, clean negative space, high-resolution`;
    case "copy":
      return `${subject}: A clearer way to move forward\n\nDiscover a thoughtful approach to ${subject}. Designed to make the next step easier, more focused, and genuinely useful. Start with what matters most, build momentum with practical choices, and make progress you can see.\n\n${options.tone ?? "Professional"} tone · ${options.language ?? "English"} · ${options.mode ?? "Blog"} · Approximately ${options.wordCount ?? "250"} words`;
    case "social":
      return `TITLE\n${subject} — the simple guide\n\nCAPTION\nA fresh perspective on ${subject} ✨ Save this for later and share it with someone who would find it useful.\n\nDESCRIPTION\nA practical, approachable look at ${subject}, with ideas you can put to work today.\n\n      #${subject.split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "Ideas"} #CreatorTips #Ainpzr`;
    case "affiliate":
      return `Campaign brief for: ${subject}\n\nLead with a genuine benefit, explain who this is for, and include a clear affiliate disclosure. Use a tagged destination URL to measure your source, medium, and campaign.`;
    case "store":
      return `Product concept: ${subject}\n\nDeliverable: a practical downloadable guide or template.\nValue: help customers move from idea to action with a clear, reusable resource.\nListing: “A practical, ready-to-use resource for ${subject}.”`;
    case "voice":
      return `VOICE SCRIPT\nWelcome. In this episode, we're exploring ${subject}. Let's make it practical, approachable, and easy to put into action.\n\nBACKGROUND MUSIC DIRECTION\nWarm ambient piano, gentle textures, soft pulse, calm and optimistic, no vocals.\n\nPODCAST OUTLINE\n1. Welcome and introduce ${subject}\n2. Explain the core idea\n3. Share one actionable example\n4. Recap and close`;
  }
}

export async function generateContent(module: ModuleId, prompt: string, options: GenerateOptions) {
  const groqKey = getKey("groq");
  const geminiKey = getKey("gemini");
  const preferred = options.provider === "Gemini" ? "gemini" : options.provider === "Groq" ? "groq" : "";
  const provider = preferred || (groqKey ? "groq" : geminiKey ? "gemini" : "");
  if (!provider) return { result: demoResult(module, prompt, options), demo: true };
  const system = getSystemPrompt(module, options);
  const result = provider === "gemini"
    ? await geminiCompletion(system, prompt)
    : await groqCompletion(system, prompt);
  if (!result) return { result: demoResult(module, prompt, options), demo: true };
  return { result, demo: false };
}

export async function getImageUrl(prompt: string, ratio = "1:1") {
  const pexelsImage = await searchPexels(prompt);
  if (pexelsImage) return pexelsImage;
  const dimensions: Record<string, string> = { "1:1": "1024x1024", "16:9": "1280x720", "9:16": "720x1280", "4:5": "1024x1280" };
  const size = dimensions[ratio] ?? dimensions["1:1"];
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 1000))}?model=flux&nologo=true&width=${size.split("x")[0]}&height=${size.split("x")[1]}`;
}
