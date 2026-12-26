"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import ImageGrid, { type ImageVariation } from "@/components/ImageGrid";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { getKey } from "@/lib/keys";
import { handoffImageToSocial, readImagePrompt, readSocialImage } from "@/lib/handoff";
import { saveFavorite, removeFavorite, getFavorites, saveHistory, type FavoriteItem } from "@/lib/store";
import type { GenerateOptions } from "@/lib/prompt";
import { trackEvent } from "@/lib/analytics";

const ratios: Record<string, [number, number]> = {
  "1:1": [1024, 1024],
  "16:9": [1280, 720],
  "9:16": [720, 1280],
  "4:5": [1024, 1280],
  "3:2": [1200, 800],
};

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

type PexelsPhoto = { id: number; alt?: string; src: { medium: string; original: string } };

export default function ImagePage() {
  const stream = useStream();
  const [subject, setSubject] = useState("");
  const [style, setStyle] = useState("Logo");
  const [lighting, setLighting] = useState("Soft studio");
  const [color, setColor] = useState("Balanced premium palette");
  const [negative, setNegative] = useState("blurry, low quality, distorted, text, watermark");
  const [ratio, setRatio] = useState("1:1");
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 900000) + 100000);
  const [strength, setStrength] = useState(75);
  const [provider, setProvider] = useState("Auto");
  const [prompt, setPrompt] = useState("");
  const [items, setItems] = useState<ImageVariation[]>([]);
  const [photos, setPhotos] = useState<PexelsPhoto[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);

  useEffect(() => {
    trackEvent("module_open", { module: "image" });
    setFavorites(getFavorites());
    const handoff = readImagePrompt();
    if (handoff) setSubject(handoff);
    const existing = readSocialImage();
    if (existing?.prompt) setPrompt(existing.prompt);
  }, []);

  async function searchPexels(query: string) {
    const key = getKey("pexels");
    if (!key || !query.trim()) { setPhotos([]); return; }
    try {
      const response = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8`, { headers: { Authorization: key } });
      if (!response.ok) throw new Error();
      const data = await response.json() as { photos?: PexelsPhoto[] };
      setPhotos(data.photos ?? []);
    } catch {
      setPhotos([]);
      notify("Pexels search is unavailable. Check the API key.", "error");
    }
  }

  function buildPrompt() {
    return `${subject.trim()}, ${style} style, ${lighting} lighting, ${color} color palette, premium composition, detailed materials, high resolution, style strength ${strength}/100, negative prompt: ${negative}`;
  }

  function createVariations(finalPrompt: string, baseSeed: number) {
    const [width, height] = ratios[ratio];
    const next = [0, 1, 2, 3].map((offset) => {
      const itemSeed = baseSeed + offset * 9973;
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=${width}&height=${height}&seed=${itemSeed}&nologo=true&style_strength=${strength}`;
      return { seed: itemSeed, url, loading: true, favorite: false };
    });
    setItems(next);
    window.setTimeout(() => setItems((current) => current.map((item) => ({ ...item, loading: false }))), 850);
  }

  async function generate() {
    if (!subject.trim()) return;
    const finalPrompt = buildPrompt();
    setPrompt(finalPrompt);
    const options: GenerateOptions = { language: "English", style, aspectRatio: ratio, seed, negativePrompt: negative, styleStrength: strength, provider };
    const result = await stream.generate("image", `Refine this image brief into one exact Pollinations prompt: ${finalPrompt}`, options);
    if (!result) return;
    const enhanced = result.trim() ? result.replace(/[\n\r]/g, " ").replace(/^["']|["']$/g, "").slice(0, 1400) : finalPrompt;
    setPrompt(enhanced);
    createVariations(enhanced, seed);
    saveHistory({ id: makeId(), module: "image", prompt: subject, result: enhanced, createdAt: new Date().toISOString() });
    notify("Four image variations are ready.");
  }

  async function retryGeneration() {
    const result = await stream.retry();
    if (!result) return;
    const enhanced = result.replace(/[\n\r]/g, " ").replace(/^["']|["']$/g, "").slice(0, 1400);
    setPrompt(enhanced);
    createVariations(enhanced, seed);
    saveHistory({ id: makeId(), module: "image", prompt: subject, result: enhanced, createdAt: new Date().toISOString() });
    notify("Four image variations are ready.");
  }

  function regenerate(item: ImageVariation) {
    const nextSeed = Math.floor(Math.random() * 900000) + 100000;
    setSeed(nextSeed);
    createVariations(prompt || buildPrompt(), nextSeed);
  }

  function favorite(item: ImageVariation) {
    const exists = favorites.some((entry) => entry.content === item.url);
    if (exists) {
      const removed = favorites.find((entry) => entry.content === item.url);
      setFavorites(removed ? removeFavorite(removed.id) : favorites);
      setItems((current) => current.map((entry) => entry.seed === item.seed ? { ...entry, favorite: false } : entry));
    } else {
      const entry: FavoriteItem = { id: makeId(), module: "image", title: subject || "Ainpzr image", content: item.url, createdAt: new Date().toISOString() };
      setFavorites(saveFavorite(entry));
      setItems((current) => current.map((entryItem) => entryItem.seed === item.seed ? { ...entryItem, favorite: true } : entryItem));
      notify("Image saved to favorites.");
    }
  }

  function useInSocial(item: ImageVariation) {
    handoffImageToSocial(item.url, prompt, `${subject.trim()} — ${style}`);
    notify("Image and caption stub sent to Social.");
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold text-white sm:text-4xl">AI Image &amp; Design</h1><p className="mt-3 max-w-2xl text-sm text-slate-400">Build precise visual briefs and generate four Pollinations variations.</p></div>
      <section className="glass rounded-2xl p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-slate-400 sm:col-span-2">Subject / idea<textarea value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={2000} className="input-dark mt-2 min-h-24 resize-y p-3 text-sm" placeholder="A futuristic perfume bottle on volcanic stone…" /></label>
          <label className="text-xs text-slate-400">Style preset<select value={style} onChange={(event) => setStyle(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm">{["Logo", "Thumbnail", "Mockup", "Social Post", "Poster", "3D Icon", "Product Shot", "UI Hero"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs text-slate-400">Aspect ratio<select value={ratio} onChange={(event) => setRatio(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm">{Object.keys(ratios).map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs text-slate-400">Lighting<input value={lighting} onChange={(event) => setLighting(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm" /></label>
          <label className="text-xs text-slate-400">Color palette<input value={color} onChange={(event) => setColor(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm" /></label>
          <label className="text-xs text-slate-400 sm:col-span-2">Negative prompt<textarea value={negative} onChange={(event) => setNegative(event.target.value)} maxLength={1000} className="input-dark mt-2 min-h-20 resize-y p-3 text-sm" /></label>
          <label className="text-xs text-slate-400">Seed<input type="number" min="1" max="9999999" value={seed} onChange={(event) => setSeed(Number(event.target.value))} className="input-dark mt-2 h-11 px-3 text-sm" /></label>
          <label className="text-xs text-slate-400">Style strength · {strength}<input aria-label="Style strength" type="range" min="0" max="100" value={strength} onChange={(event) => setStrength(Number(event.target.value))} className="mt-4 block w-full accent-cyan-400" /></label>
          <label className="text-xs text-slate-400 sm:col-span-2">AI provider<select value={provider} onChange={(event) => setProvider(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm"><option>Auto</option><option>Groq</option><option>Gemini</option><option>Demo</option></select></label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={stream.isStreaming || !subject.trim()} onClick={() => void generate()} className="btn-primary">{stream.isStreaming ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}{stream.isStreaming ? "Designing…" : "Generate 4 variations"}</button>{stream.isStreaming && <button type="button" onClick={stream.cancel} className="btn-ghost">Stop</button>}<button type="button" onClick={() => void searchPexels(subject)} className="btn-ghost">Search Pexels references</button></div>
      </section>
      {stream.error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"><span>{stream.error}{stream.retryCountdown ? ` Retry available in ${stream.retryCountdown}s.` : ""}</span><button type="button" disabled={stream.retryCountdown > 0} onClick={() => void retryGeneration()} className="rounded-lg border border-rose-200/20 px-3 py-2 text-xs font-semibold disabled:opacity-50">{stream.retryCountdown ? `Retry in ${stream.retryCountdown}s` : "Retry"}</button></div>}
      {photos.length > 0 && <section className="glass mt-5 rounded-2xl p-4"><h2 className="text-sm font-semibold text-white">Pexels inspiration</h2><div className="mt-3 flex gap-3 overflow-x-auto">{photos.map((photo) => <a key={photo.id} href={photo.src.original} target="_blank" rel="noreferrer" className="shrink-0 overflow-hidden rounded-xl border border-white/10"><img src={photo.src.medium} alt={photo.alt ?? "Pexels reference"} className="h-32 w-44 object-cover" /></a>)}</div></section>}
      {prompt && <div className="mt-5 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.04] px-4 py-3"><p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Prompt preview</p><p className="mt-2 text-sm leading-6 text-slate-300">{prompt}</p></div>}
      {items.length > 0 && <section className="mt-5"><ImageGrid items={items} prompt={prompt} onFavorite={favorite} onRegenerate={regenerate} onUseInSocial={useInSocial} /></section>}
    </div>
  );
}
