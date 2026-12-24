"use client";

import { Download, Heart, ImageOff, RefreshCw, Send } from "lucide-react";
import { notify } from "@/components/Toast";

export type ImageVariation = { seed: number; url: string; loading: boolean; favorite: boolean };

type Props = {
  items: ImageVariation[];
  prompt: string;
  onFavorite: (item: ImageVariation) => void;
  onRegenerate: (item: ImageVariation) => void;
  onUseInSocial: (item: ImageVariation) => void;
};

export default function ImageGrid({ items, prompt, onFavorite, onRegenerate, onUseInSocial }: Props) {
  async function download(url: string, seed: number) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Image download failed (${response.status}).`);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `ainpzr-image-${seed}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      notify("The browser blocked direct download. Open the image to save it.", "error");
    }
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <article key={item.seed} className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-black/10">
          <div className="relative aspect-square overflow-hidden bg-slate-950">
            {item.loading ? <div className="skeleton absolute inset-0" /> : (
              // Pollinations serves cross-origin images; a plain img is required for static export.
              // eslint-disable-next-next-line @next/next/no-img-element
              <img src={item.url} alt={prompt} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]" onError={(event) => { event.currentTarget.style.display = "none"; }} />
            )}
            {!item.loading && <div className="pointer-events-none absolute inset-0 grid place-items-center text-slate-500"><ImageOff size={18} /></div>}
          </div>
          <div className="grid grid-cols-2 gap-2 p-3">
            <button type="button" disabled={item.loading} onClick={() => void download(item.url, item.seed)} className="btn-ghost px-2 py-2 text-xs"><Download size={14} />PNG</button>
            <button type="button" onClick={onFavorite.bind(null, item)} className={`btn-ghost px-2 py-2 text-xs ${item.favorite ? "text-rose-300" : ""}`}><Heart size={14} fill={item.favorite ? "currentColor" : "none"} />Favorite</button>
            <button type="button" onClick={() => void navigator.clipboard.writeText(prompt).then(() => notify("Prompt copied.")).catch(() => notify("Clipboard access is unavailable.", "error"))} className="btn-ghost px-2 py-2 text-xs">Copy prompt</button>
            <button type="button" onClick={onUseInSocial.bind(null, item)} className="btn-ghost px-2 py-2 text-xs"><Send size={14} />Social</button>
            <button type="button" onClick={onRegenerate.bind(null, item)} className="btn-ghost col-span-2 px-2 py-2 text-xs"><RefreshCw size={14} />Regenerate seed {item.seed}</button>
          </div>
        </article>
      ))}
    </div>
  );
}
