"use client";

export type ImageHandoff = {
  url: string;
  prompt: string;
  caption?: string;
  createdAt: string;
};

export type SocialHandoff = {
  url?: string;
  prompt?: string;
  caption: string;
  createdAt: string;
};

export function handoffImagePrompt(prompt: string): void {
  window.localStorage.setItem("ainpzr:handoff:image-prompt", JSON.stringify({ prompt, createdAt: new Date().toISOString() }));
  window.dispatchEvent(new CustomEvent("ainpzr:handoff", { detail: { type: "image-prompt", prompt } }));
}

export function readImagePrompt(): string {
  try {
    const value = JSON.parse(window.localStorage.getItem("ainpzr:handoff:image-prompt") ?? "{}") as { prompt?: string };
    return value.prompt ?? "";
  } catch {
    return "";
  }
}

export function handoffImageToSocial(url: string, prompt: string, caption = ""): void {
  const handoff: ImageHandoff = { url, prompt, caption, createdAt: new Date().toISOString() };
  window.localStorage.setItem("ainpzr:handoff:social-image", JSON.stringify(handoff));
  window.dispatchEvent(new CustomEvent("ainpzr:handoff", { detail: { type: "social-image", handoff } }));
}

export function readSocialImage(): ImageHandoff | null {
  try {
    const value = JSON.parse(window.localStorage.getItem("ainpzr:handoff:social-image") ?? "null") as ImageHandoff | null;
    return value;
  } catch {
    return null;
  }
}

export function handoffVideoToSocial(caption: string): void {
  const handoff: SocialHandoff = { caption, createdAt: new Date().toISOString() };
  window.localStorage.setItem("ainpzr:handoff:social-copy", JSON.stringify(handoff));
  window.dispatchEvent(new CustomEvent("ainpzr:handoff", { detail: { type: "social-copy", handoff } }));
}

export function readSocialCopy(): SocialHandoff | null {
  try {
    return JSON.parse(window.localStorage.getItem("ainpzr:handoff:social-copy") ?? "null") as SocialHandoff | null;
  } catch {
    return null;
  }
}
