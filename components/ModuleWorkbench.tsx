"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Link2, Plus, Volume2 } from "lucide-react";
import type { FormEvent } from "react";
import ToolLayout from "@/components/ToolLayout";
import { generateContent, getImageUrl } from "@/lib/api";
import {
  getAffiliateLinks, getProducts, getQueuedPosts, queuePost, saveAffiliateLink, saveProduct, trackAffiliateClick,
  type AffiliateLink, type DigitalProduct, type QueuedPost,
} from "@/lib/store";
import { moduleNames, type GenerateOptions, type ModuleId } from "@/lib/prompt";

type Props = { module: ModuleId; description: string };

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function makeSlug() {
  return Math.random().toString(36).slice(2, 8);
}

export default function ModuleWorkbench({ module, description }: Props) {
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

  useEffect(() => {
    setQueued(getQueuedPosts());
    setLinks(getAffiliateLinks());
    setProducts(getProducts());
  }, []);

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
      const generated = await generateContent(module, prompt, options);
      setOutput(generated.result);
      setDemo(generated.demo);
      if (module === "image") setImageUrl(await getImageUrl(generated.result));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong while generating.");
    } finally {
      setLoading(false);
    }
  }, [module, options, prompt]);

  function addToQueue() {
    if (!output) return;
    setQueued(queuePost({ id: makeId(), platform: options.platform ?? "Social media", content: output, createdAt: new Date().toISOString() }));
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
        shortCode: makeSlug(),
        clicks: 0,
        createdAt: new Date().toISOString(),
      };
      setLinks(saveAffiliateLink(link));
      setDestination("");
      setCampaign("");
    } catch (reason) {
      setLinkError(reason instanceof Error ? reason.message : "Enter a valid destination URL.");
    }
  }

  async function copyTrackedUrl(code: string) {
    const url = `${window.location.origin}/modules/affiliate#${code}`;
    try {
      await navigator.clipboard.writeText(url);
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
      createdAt: new Date().toISOString(),
    };
    setProducts(saveProduct(product));
    setProductName("");
    setProductDescription("");
    setProductPrice("");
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
      output={output}
      demo={demo}
      loading={loading}
      error={error}
      imageUrl={imageUrl}
      onGenerate={() => void generate()}
    >
      {module === "social" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={addToQueue} disabled={!output} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-medium text-cyan-100 disabled:opacity-40"><Plus size={14} />Save generated post to queue</button>
          <p className="text-xs leading-5 text-slate-500">Auto-upload requires Meta or YouTube App Review; this queue stays in this browser.</p>
        </div>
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
                <button type="button" onClick={() => openTrackedDestination(link)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-2 text-xs text-slate-300 hover:bg-white/5">Track click <ExternalLink size={12} /></button>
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
            <input aria-label="Product description" className="input-dark h-11 px-3 text-sm sm:col-span-2" placeholder="Short product description" value={productDescription} onChange={(event) => setProductDescription(event.target.value)} />
            <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-sky-300/20 bg-sky-300/10 px-4 text-sm font-medium text-sky-100 hover:bg-sky-300/15 sm:col-span-2"><Plus size={15} />Add product</button>
          </form>
          <p className="mt-2 text-xs text-slate-500">Products are saved in localStorage. Buy buttons are payment placeholders; connect a payment provider before accepting orders.</p>
          {products.length > 0 && <div className="mt-4 grid gap-3 sm:grid-cols-2">{products.map((product) => (
            <article key={product.id} className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
              <div className="flex items-start justify-between gap-3"><h3 className="font-medium text-slate-100">{product.name}</h3><span className="shrink-0 rounded-full bg-amber-300/10 px-2.5 py-1 text-xs text-amber-200">{product.price || "Price on request"}</span></div>
              {product.description && <p className="mt-2 text-sm leading-5 text-slate-400">{product.description}</p>}
              <a href="#payment-provider-needed" onClick={(event) => { event.preventDefault(); window.alert("Payment placeholder: connect a checkout provider to accept orders."); }} className="mt-4 inline-flex rounded-lg bg-sky-400/10 px-3 py-2 text-xs font-medium text-sky-200">Buy · payment placeholder</a>
            </article>
          ))}</div>}
        </div>
      )}
      {module === "voice" && output && (
        <div className="mt-4"><button type="button" onClick={speakOutput} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-medium text-cyan-100"><Volume2 size={14} />Play voice script</button><span className="ml-3 text-xs text-slate-500">Uses your browser&apos;s SpeechSynthesis voice.</span></div>
      )}
      {module === "social" && queued.length > 0 && (
        <div className="mt-5 border-t border-white/[0.07] pt-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-200">Saved queue <span className="text-slate-500">({queued.length})</span></h2>
          <div className="space-y-2">{queued.map((post) => <article key={post.id} className="rounded-xl border border-white/[0.07] bg-black/10 p-3"><p className="text-[11px] uppercase tracking-wider text-cyan-300">{post.platform}</p><p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{post.content}</p></article>)}</div>
        </div>
      )}
    </ToolLayout>
  );
}
