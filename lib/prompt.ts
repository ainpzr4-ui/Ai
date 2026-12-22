export type ModuleId = "code" | "video" | "image" | "copy" | "social" | "affiliate" | "store" | "voice";

export type GenerateOptions = {
  language?: string;
  tone?: string;
  platform?: string;
};

export const modulePrompts: Record<ModuleId, string> = {
  code: "You are an expert software engineer. Create complete, readable code for the requested project. State assumptions briefly and use fenced code blocks with filenames where useful.",
  video: "You are a video producer. Create a practical video package with a polished script, voiceover text, stock-footage search keywords, and timestamped SRT subtitles.",
  image: "You are a visual art director. Turn the request into a vivid, specific image-generation prompt with composition, lighting, palette, and style. Return the prompt only.",
  copy: "You are an expert multilingual copywriter. Write compelling, audience-aware copy in the requested language and tone.",
  social: "You are a social media strategist. Create a platform-appropriate post with caption, a concise call to action, and relevant hashtags.",
  affiliate: "You are an affiliate marketing assistant. Provide a clear campaign description and practical UTM tracking guidance for the supplied destination.",
  store: "You are a digital product strategist. Describe a useful digital product and provide a clear, buyer-friendly product listing.",
  voice: "You are a voice and podcast producer. Create natural spoken text, a background music direction, and a concise podcast outline.",
};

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
