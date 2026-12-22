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
};

export const modulePrompts: Record<ModuleId, string> = {
  code: "You are an expert software engineer. Create runnable, readable code for the requested project. Include a short explanation after the code when helpful.",
  video: "You are a video producer. Return a complete package with a scene-by-scene table (time, visual, narration), voiceover, Pexels-ready search keywords, and timestamped SRT subtitles.",
  image: "You are a visual art director. Return a detailed image-generation prompt with composition, lighting, palette, and style. Keep it suitable for image-generation models.",
  copy: "You are an expert multilingual copywriter. Write audience-aware copy in the requested language, mode, tone, and approximate word count.",
  social: "You are a social media strategist. Return an optimized title, caption, description, call to action, and relevant hashtags for the selected platform.",
  affiliate: "You are an affiliate marketing assistant. Provide a clear campaign description and practical UTM tracking guidance for the supplied destination.",
  store: "You are a digital product strategist. Describe a useful digital product and provide a clear, buyer-friendly product listing.",
  voice: "You are a voice and podcast producer. Create natural spoken text, a background music direction, and a concise podcast outline.",
};

export function getSystemPrompt(module: ModuleId, options: GenerateOptions): string {
  return `${modulePrompts[module]}\nLanguage: ${options.language ?? "English"}. Tone: ${options.tone ?? "clear and helpful"}. Platform: ${options.platform ?? "not specified"}. Mode: ${options.mode ?? "general"}. Target length: ${options.wordCount ?? "standard"}.`;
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
