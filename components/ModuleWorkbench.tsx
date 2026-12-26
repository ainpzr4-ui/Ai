"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, ExternalLink, Link2, Plus, Trash2, Volume2 } from "lucide-react";
import type { FormEvent } from "react";
import ToolLayout from "@/components/ToolLayout";
import { generateContent, getImageUrl } from "@/lib/api";
import {
  deleteAffiliateLink, deleteProduct, getAffiliateLinks, getProducts, getQueuedPosts, queuePost,
  removeQueuedPost, saveAffiliateLink, saveHistory, saveProduct, trackAffiliateClick,
  type AffiliateLink, type DigitalProduct, type QueuedPost,
} from "@/lib/store";
import { moduleNames, type GenerateOptions, type ModuleId } from "@/lib/prompt";
import { base62, downloadFile } from "@/lib/utils";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { getKeys } from "@/lib/keys";
import { readSocialCopy, readSocialImage } from "@/lib/handoff";
import { trackEvent } from "@/lib/analytics";

type Props = { module: ModuleId; description: string };

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export default function ModuleWorkbench({ module, description }: Props) {
  const stream = useStream();
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState<GenerateOptions>({});
  const [output, setOutput] = useState("");
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [queued, setQueued] = useState<QueuedPost[]>([]);
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [products, setProducts] = useState<DigitalProduct[]>([]);
  const [destination, setDestination] = useState("");
  const [campaign, setCampaign] = useState("");
  const [linkError, setLinkError] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productType, setProductType] = useState("Prompt");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [voiceRate, setVoiceRate] = useState(1);
  const [voicePitch, setVoicePitch] = useState(1);
  const [speechVoices, setSpeechVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");

  useEffect(() => {
    trackEvent("module_open", { module });
    setQueued(getQueuedPosts());
    setLinks(getAffiliateLinks());
    setProducts(getProducts());
    if (module === "social") {
      const copy = readSocialCopy();
      const image = readSocialImage();
      if (copy?.caption) setPrompt(copy.caption);
      if (image?.url) {
        const caption = image.caption || copy?.caption || image.prompt || "";
        setPrompt(caption);
        setQueued(queuePost({ id: makeId(), platform: "Social media", content: `${caption}\n\nImage: ${image.url}`, createdAt: new Date().toISOString() }));
      }
    }
    if ("speechSynthesis" in window) {
      const updateVoices = () => setSpeechVoices(window.speechSynthesis.getVoices());
      updateVoices();
      window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
    }
  }, [module]);

  useEffect(() => {
    if (stream.tokens) setOutput(stream.tokens);
  }, [stream.tokens]);

  useEffect(() => {
    if (module !== "affiliate") return;
    const code = window.location.hash.slice(1);
    if (!code) return;
    const link = getAffiliateLinks().find((item) => item.shortCode === code);
    if (!link) return;
    trackAffiliateClick(link.id);
    window.location.replace(link.destination);
  }, [module]);

  const generate = useCallback(async () => {
    setLoading(true);
    setError("");
    setImageUrl("");
    try {
      const result = await stream.generate(module, prompt, options);
      setOutput(result);
      const hasKey = Boolean(getKeys().groq || getKeys().gemini);
      const demoOutput = !hasKey || options.provider === "Demo";
      setDemo(demoOutput);
      if (result) {
        saveHistory({ id: makeId(), module, prompt, result, createdAt: new Date().toISOString() });
        if (module === "image") setImageUrl(await getImageUrl(result, options.aspectRatio));
        notify(demoOutput ? "Demo output ready." : "Generation complete.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong while generating.");
    } finally {
      setLoading(false);
    }
  }, [module, options, prompt]);

  async function retryGeneration() {
    const result = await stream.retry();
    if (!result) return;
    setOutput(result);
    const hasKey = Boolean(getKeys().groq || getKeys().gemini);
    const demoOutput = !hasKey || options.provider === "Demo";
    setDemo(demoOutput);
    saveHistory({ id: makeId(), module, prompt, result, createdAt: new Date().toISOString() });
    notify(demoOutput ? "Demo output ready." : "Generation complete.");
  }

  function addToQueue() {
    if (!output) return;
    setQueued(queuePost({ id: makeId(), platform: options.platform ?? "Social media", content: output, createdAt: new Date().toISOString() }));
    notify("Draft saved to your local queue.");
  }

  function createAffiliateLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLinkError("");
    try {
      const url = new URL(destination);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Use a valid HTTP or HTTPS destination URL.");
      if (campaign.trim()) {
        url.searchParams.set("utm_source", "ainpzr");
        url.searchParams.set("utm_medium", "affiliate");
        url.searchParams.set("utm_campaign", campaign.trim());
      }
      const link = {
        id: makeId(),
        name: campaign.trim() || url.hostname,
        destination: url.toString(),
        shortCode: base62(),
        clicks: 0,
        createdAt: new Date().toISOString(),
      };
      setLinks(saveAffiliateLink(link));
      setDestination("");
      setCampaign("");
      notify("Tracked link created.");
    } catch (reason) {
      setLinkError(reason instanceof Error ? reason.message : "Enter a valid destination URL.");
    }
  }

  async function copyTrackedUrl(code: string) {
    const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}/modules/affiliate#${code}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("Tracked URL copied.");
    } catch {
      setLinkError("Clipboard access is unavailable in this browser.");
    }
  }

  function openTrackedDestination(link: AffiliateLink) {
    setLinks(trackAffiliateClick(link.id));
    window.open(link.destination, "_blank", "noopener,noreferrer");
  }

  function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!productName.trim()) return;
    const product = {
      id: makeId(),
      name: productName.trim(),
      description: productDescription.trim(),
      price: productPrice.trim(),
      type: productType,
      checkoutUrl: checkoutUrl.trim(),
      createdAt: new Date().toISOString(),
    };
    setProducts(saveProduct(product));
    setProductName("");
    setProductDescription("");
    setProductPrice("");
    setCheckoutUrl("");
    notify("Product added to your local catalog.");
  }

  function speakOutput() {
    if (!("speechSynthesis" in window)) {
      setError("Speech playback is not supported by this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const spokenText = output.split(/\n(?:BACKGROUND MUSIC PROMPT|PODCAST OUTLINE)/i)[0].replace(/^VOICE SCRIPT\n/i, "");
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = options.language === "Hindi" ? "hi-IN" : "en-US";
    utterance.rate = voiceRate;
    utterance.pitch = voicePitch;
    const voice = speechVoices.find((item) => item.name === selectedVoice);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <ToolLayout
      module={module}
      title={moduleNames[module]}
      description={description}
      prompt={prompt}
      setPrompt={setPrompt}
      options={options}
      setOptions={setOptions}
      output={stream.tokens || output}
      demo={demo}
      loading={stream.isStreaming || loading}
      error={stream.error || error}
      imageUrl={imageUrl}
      onGenerate={() => void generate()}
      onCancel={stream.cancel}
      onRetry={() => void retryGeneration()}
      retryCountdown={stream.retryCountdown}
      onRegenerate={() => void generate()}
    >
      {module === "social" && (
        <>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={addToQueue} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-medium text-cyan-100 disabled:opacity-40"><Plus size={14} />Save generated post to queue</button>
          <p className="text-xs leading-5 text-slate-500">Auto-upload requires Meta or YouTube App Review; this queue stays in this browser.</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadFile("social-queue.json", JSON.stringify(queued, null, 2), "application/json")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">Export queue JSON</button>
        </div>
        </>
      )}
      {module === "affiliate" && (
        <div className="mt-5 border-t border-white/[0.07] pt-5">
          <h2 className="text-sm font-semibold text-slate-200">Create a tracked link</h2>
          <form onSubmit={createAffiliateLink} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input aria-label="Destination URL" className="input-dark h-11 px-3 text-sm" placeholder="https://example.com/product" type="url" required value={destination} onChange={(event) => setDestination(event.target.value)} />
            <input aria-label="Campaign name" className="input-dark h-11 px-3 text-sm" placeholder="Campaign name (optional)" value={campaign} onChange={(event) => setCampaign(event.target.value)} />
            <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-sky-300/20 bg-sky-300/10 px-4 text-sm font-medium text-sky-100 hover:bg-sky-300/15"><Link2 size={15} />Create link</button>
          </form>
          {linkError && <p role="alert" className="mt-2 text-xs text-rose-300">{linkError}</p>}
          <p className="mt-2 text-xs leading-5 text-slate-500">Links and click counts are stored locally in this browser. Add a campaign name to append UTM tags.</p>
          {links.length > 0 && <div className="mt-4 space-y-2">{links.map((link) => (
            <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-black/10 px-3 py-3">
              <div className="min-w-0"><p className="truncate text-sm font-medium text-slate-200">{link.name}</p><p className="truncate text-xs text-slate-500">{link.destination}</p></div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">{link.clicks} clicks</span>
                <button type="button" onClick={() => void copyTrackedUrl(link.shortCode)} className="rounded-lg border border-white/10 px-2.5 py-2 text-xs text-slate-300 hover:bg-white/5">Copy URL</button>
                <a target="_blank" rel="noreferrer" href={`https://api.qrserver.com/v1/create-qr-code/?size=128x128&data=${encodeURIComponent(`${typeof window !== "undefined" ? `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai"}` : ""}/modules/affiliate#${link.shortCode}`)}`} className="rounded-lg border border-white/10 px-2.5 py-2 text-xs text-slate-300 hover:bg-white/5">QR</a>
                <button type="button" onClick={() => openTrackedDestination(link)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-2 text-xs text-slate-300 hover:bg-white/5">Track click <ExternalLink size={12} /></button>
                <button type="button" aria-label="Delete affiliate link" onClick={() => setLinks(deleteAffiliateLink(link.id))} className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-rose-300"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}</div>}
        </div>
      )}
      {module === "store" && (
        <div className="mt-5 border-t border-white/[0.07] pt-5">
          <h2 className="text-sm font-semibold text-slate-200">Your digital products</h2>
          <form onSubmit={createProduct} className="mt-3 grid gap-3 sm:grid-cols-2">
            <input aria-label="Product name" className="input-dark h-11 px-3 text-sm" placeholder="Product name" required value={productName} onChange={(event) => setProductName(event.target.value)} />
            <input aria-label="Price" className="input-dark h-11 px-3 text-sm" placeholder="Price (e.g. $12)" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} />
            <select aria-label="Product type" className="input-dark h-11 px-3 text-sm" value={productType} onChange={(event) => setProductType(event.target.value)}><option>Prompt</option><option>Template</option><option>E-book</option></select>
            <input aria-label="Payment link" className="input-dark h-11 px-3 text-sm" placeholder="Checkout URL (optional)" type="url" value={checkoutUrl} onChange={(event) => setCheckoutUrl(event.target.value)} />
            <input aria-label="Product description" className="input-dark h-11 px-3 text-sm sm:col-span-2" placeholder="Short product description" value={productDescription} onChange={(event) => setProductDescription(event.target.value)} />
            <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-sky-300/20 bg-sky-300/10 px-4 text-sm font-medium text-sky-100 hover:bg-sky-300/15 sm:col-span-2"><Plus size={15} />Add product</button>
          </form>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-slate-500">Products are saved in this browser. Add a checkout URL to configure the Buy button.</p><button type="button" onClick={() => downloadFile("ainpzr-catalog.json", JSON.stringify(products, null, 2), "application/json")} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><Download size={13} />Export catalog</button></div>
          {products.length > 0 && <div className="mt-4 grid gap-3 sm:grid-cols-2">{products.map((product) => (
            <article key={product.id} className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
              <div className="flex items-start justify-between gap-3"><h3 className="font-medium text-slate-100">{product.name}</h3><span className="shrink-0 rounded-full bg-amber-300/10 px-2.5 py-1 text-xs text-amber-200">{product.price || "Price on request"}</span></div>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-slate-500">{product.type ?? "Digital product"}</p>
              {product.description && <p className="mt-2 text-sm leading-5 text-slate-400">{product.description}</p>}
              <div className="mt-4 flex items-center justify-between"><a href={product.checkoutUrl || "#checkout-placeholder"} target={product.checkoutUrl ? "_blank" : undefined} rel={product.checkoutUrl ? "noreferrer" : undefined} onClick={(event) => { if (!product.checkoutUrl) { event.preventDefault(); notify("Add a checkout URL to enable purchases.", "error"); } }} className="inline-flex rounded-lg bg-sky-400/10 px-3 py-2 text-xs font-medium text-sky-200">Buy</a><button type="button" aria-label={`Delete ${product.name}`} onClick={() => setProducts(deleteProduct(product.id))} className="rounded-lg p-2 text-slate-500 hover:text-rose-300"><Trash2 size={14} /></button></div>
            </article>
          ))}</div>}
        </div>
      )}
      {module === "voice" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-slate-400">Speech rate · {voiceRate.toFixed(1)}<input aria-label="Speech rate" type="range" min="0.5" max="2" step="0.1" value={voiceRate} onChange={(event) => setVoiceRate(Number(event.target.value))} className="mt-2 block w-full accent-cyan-400" /></label>
          <label className="text-xs text-slate-400">Voice pitch · {voicePitch.toFixed(1)}<input aria-label="Voice pitch" type="range" min="0.5" max="2" step="0.1" value={voicePitch} onChange={(event) => setVoicePitch(Number(event.target.value))} className="mt-2 block w-full accent-cyan-400" /></label>
          <label className="text-xs text-slate-400 sm:col-span-2">Browser voice
            <select aria-label="Speech synthesis voice" value={selectedVoice} onChange={(event) => setSelectedVoice(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm">
              <option value="">Default voice</option>
              {speechVoices.map((voice) => <option key={`${voice.name}-${voice.lang}`} value={voice.name}>{voice.name} · {voice.lang}</option>)}
            </select>
          </label>
          {output && <div className="sm:col-span-2"><button type="button" onClick={speakOutput} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-medium text-cyan-100"><Volume2 size={14} />Play voice script</button><button type="button" onClick={() => downloadFile("voice-script.txt", output)} className="ml-2 inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><Download size={14} />Download script</button><span className="ml-3 text-xs text-slate-500">Uses your browser&apos;s SpeechSynthesis voice.</span></div>}
        </div>
      )}
      {module === "social" && queued.length > 0 && (
        <div className="mt-5 border-t border-white/[0.07] pt-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-200">Saved queue <span className="text-slate-500">({queued.length})</span></h2>
          <div className="space-y-2">{queued.map((post) => <article key={post.id} className="rounded-xl border border-white/[0.07] bg-black/10 p-3"><div className="flex justify-between"><p className="text-[11px] uppercase tracking-wider text-cyan-300">{post.platform}</p><button type="button" onClick={() => setQueued(removeQueuedPost(post.id))} aria-label="Delete queued post" className="text-slate-500 hover:text-rose-300"><Trash2 size={14} /></button></div><p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{post.content}</p></article>)}</div>
        </div>
      )}
    </ToolLayout>
  );
}
