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
  mood?: string;
  genre?: string;
  bpm?: string;
  instruments?: string;
  currency?: "INR" | "USD";
};

export const modulePrompts: Record<ModuleId, string> = {
  code: "You are a senior full-stack engineer. Build complete, runnable, production-minded code. Return the primary implementation first in one fenced code block, then concise setup or usage notes. Never fabricate missing APIs; mark assumptions clearly.",
  video: "You are an award-winning short-form video director and scriptwriter. Create a complete, usable production package with visual specificity, natural voiceover, pause markers, Pexels keywords, and valid subtitle timestamps.",
  image: "You are a world-class visual art director and prompt engineer. Create a precise, visually coherent generation prompt with subject, composition, camera or perspective, lighting, materials, palette, style, and negative guidance.",
  copy: "You are an expert multilingual conversion copywriter and editor. Produce audience-aware, original copy in the requested language and tone with clear hierarchy and no unsupported facts.",
  social: "You are a senior social media strategist. Create platform-native, audience-aware drafts with specific hooks and clear calls to action. Respect platform limits and never claim posts have been published.",
  affiliate: "You are an affiliate marketing strategist. Build transparent campaigns with correctly attributed UTM parameters and clear affiliate disclosures.",
  store: "You are a digital product strategist and conversion copywriter. Develop specific, deliverable products with honest positioning, clear outcomes, and buyer-friendly listings.",
  voice: "You are an experienced voice and podcast producer. Write natural, speakable scripts and production-ready music direction with useful pacing.",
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
  if (module === "social") {
    const format = options.mode ?? "post";
    if (format === "calendar") return `${base}Create exactly seven daily social drafts for one week. For each day include DAY, PLATFORM, HOOK, CAPTION, and HASHTAGS. Vary hooks and formats; keep each caption within the selected platform's current character limit. Do not claim any content is posted.`;
    if (format === "youtube") return `${base}Create a YouTube package with TITLE (max 100 characters), DESCRIPTION, comma-separated TAGS, THUMBNAIL PROMPT, and timestamped CHAPTERS.`;
    if (format === "instagram") return `${base}Create an Instagram package with CAPTION (max 2,200 characters), HASHTAGS, and a concise shot-by-shot REEL SCRIPT.`;
    if (format === "x-thread") return `${base}Write a compelling X thread. Each numbered post must be no more than 280 characters; include a strong opening and useful progression.`;
    if (format === "linkedin") return `${base}Write a professional LinkedIn post, with a clear insight, readable short paragraphs, relevant hashtags, and no more than 3,000 characters.`;
    return `${base}Create a Facebook post with an engaging opening, useful caption, relevant hashtags, and a clear call to action.`;
  }
  if (module === "store") {
    if (options.mode === "ideas") return `${base}Generate exactly five distinct, realistically scoped digital product ideas. For each, include a name, product type, target buyer, promised outcome, key contents, and a suggested price in ${options.currency ?? "USD"}. Avoid unsupported income claims.`;
    return `${base}Create a polished product listing with a concise title, markdown description, tangible deliverables, audience, and an honest value proposition.`;
  }
  if (module === "voice") {
    if (options.mode === "hooks") return `${base}Generate exactly five distinct spoken hook lines for an audio or podcast opening. Keep each natural to say aloud and under 20 words.`;
    if (options.mode === "music") return `${base}Return a concise production-ready background music direction. Mood: ${options.mood ?? "warm"}; genre: ${options.genre ?? "ambient"}; BPM: ${options.bpm ?? "90"}; instruments: ${options.instruments ?? "piano and soft textures"}. Include dynamics and vocal guidance.`;
    if (options.mode === "outline") return `${base}Create a practical podcast outline with INTRO, 3–5 titled SEGMENTS, OUTRO, and at least five open-ended interview QUESTIONS.`;
    return `${base}Write natural, clearly paced spoken narration with short sentences and pronunciation-friendly phrasing.`;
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
