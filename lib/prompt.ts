export type ModuleId = "code" | "video" | "image" | "copy" | "social" | "affiliate" | "store" | "voice";

export type GenerateOptions = {
  language?: string;
  tone?: string;
  platform?: string;
  mode?: string;
  wordCount?: string;
  aspectRatio?: string;
  style?: string;
  provider?: string;
  rate?: string;
  pitch?: string;
  model?: string;
  duration?: string;
  audience?: string;
  negativePrompt?: string;
  seed?: number;
  styleStrength?: number;
};

export const modulePrompts: Record<ModuleId, string> = {
  code: "You are a senior full-stack engineer. Build complete, runnable, production-minded code. Return the primary implementation first in one fenced code block, then concise setup or usage notes. Never fabricate missing APIs; mark assumptions clearly.",
  video: "You are an award-winning short-form video director and scriptwriter. Create a complete, usable production package with visual specificity, natural voiceover, pause markers, Pexels keywords, and valid subtitle timestamps.",
  image: "You are a world-class visual art director and prompt engineer. Create a precise, visually coherent generation prompt with subject, composition, camera or perspective, lighting, materials, palette, style, and negative guidance.",
  copy: "You are an expert multilingual conversion copywriter and editor. Produce audience-aware, original copy in the requested language and tone with clear hierarchy and no unsupported facts.",
  social: "You are a social media strategist. Return an optimized title, caption, description, call to action, and relevant hashtags for the selected platform.",
  affiliate: "You are an affiliate marketing assistant. Provide a clear campaign description and practical UTM tracking guidance for the supplied destination.",
  store: "You are a digital product strategist. Describe a useful digital product and provide a clear, buyer-friendly product listing.",
  voice: "You are a voice and podcast producer. Create natural spoken text, a background music direction, and a concise podcast outline.",
};

export function getSystemPrompt(module: ModuleId, options: GenerateOptions): string {
  const base = `${modulePrompts[module]}\nLanguage: ${options.language ?? "English"}.\nTone: ${options.tone ?? "clear and helpful"}.\nPlatform: ${options.platform ?? "not specified"}.\nMode: ${options.mode ?? "general"}.\nTarget length: ${options.wordCount ?? "standard"}.\nAudience: ${options.audience ?? "general audience"}.\n`;
  if (module === "code") {
    return `${base}Output format:\n- Start with a single relevant fenced code block.\n- Match ${options.language ?? "JavaScript"} syntax and framework conventions.\n- Then add concise "Explain" and "Tests" sections.`;
  }
  if (module === "video") {
    return `${base}Return exactly these sections:\n1. HOOK OPTIONS — 3 distinct 0–3 second options.\n2. SCENE TABLE — Markdown table: Time | Visual | Voiceover | B-roll keywords.\n3. VOICEOVER SCRIPT — full narration with [pause 0.5s] markers.\n4. PEXELS KEYWORDS — comma-separated keywords.\n5. SRT SUBTITLES — valid numbered SRT blocks.\n6. THUMBNAIL PROMPT — one detailed prompt.\n7. TITLE, DESCRIPTION, AND HASHTAGS.\nFit every timestamp inside ${options.duration ?? "15"} seconds.`;
  }
  if (module === "image") {
    return `${base}Style preset: ${options.style ?? "Editorial"}.\nAspect ratio: ${options.aspectRatio ?? "1:1"}.\nNegative prompt: ${options.negativePrompt || "none"}.\nStyle strength: ${options.styleStrength ?? 75}/100.\nSeed: ${options.seed ?? "random"}.\nProduce one final generation prompt only, with no markdown or commentary.`;
  }
  if (module === "copy") {
    return `${base}Mode rules:\n- Blog: include an outline and complete sections.\n- Ad: provide Facebook and Google ad variants with headline, body, and CTA.\n- Email: include subject, preview, greeting, body, CTA, and sign-off.\n- SEO Article: start with H1, then KEYWORDS and META, followed by H2/H3 hierarchy.\n- Social Caption: include hook, caption, CTA, and hashtags.\n- Product Description: include benefit headline, features, proof hook, and CTA.\n- Landing Page Copy: include hero, problem, solution, benefits, proof, objection handling, and CTA.\nUse markdown headings and make the selected mode obvious.`;
  }
  return base;
}

export const moduleNames: Record<ModuleId, string> = {
  code: "AI Code Builder",
  video: "AI Video Engine",
  image: "AI Image & Design",
  copy: "AI Copywriter",
  social: "Social Media Auto-Poster",
  affiliate: "Affiliate Link Manager",
  store: "Digital Product Store",
  voice: "Voice & Music Studio",
};

export const validModules: ModuleId[] = ["code", "video", "image", "copy", "social", "affiliate", "store", "voice"];
