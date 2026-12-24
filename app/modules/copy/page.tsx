"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Download, LoaderCircle, Sparkles } from "lucide-react";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { calculateTextStats } from "@/lib/textStats";
import { copyText, downloadFile } from "@/lib/utils";
import { saveHistory } from "@/lib/store";
import type { GenerateOptions } from "@/lib/prompt";

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

type Section = { heading: string; body: string };

function headingSections(text: string): Section[] {
  const matches = [...text.matchAll(/^#{1,3}\s+(.+)$/gm)];
  if (!matches.length) return [{ heading: "Full copy", body: text }];
  return matches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = index + 1 < matches.length ? (matches[index + 1].index ?? text.length) : text.length;
    return { heading: match[1].trim(), body: text.slice(start, end).trim() };
  });
}

export default function CopyPage() {
  const stream = useStream();
  const [brief, setBrief] = useState("");
  const [mode, setMode] = useState("Blog");
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("Medium");
  const [audience, setAudience] = useState("");
  const [provider, setProvider] = useState("Auto");
  const [output, setOutput] = useState("");
  const [variantA, setVariantA] = useState("");
  const [variantB, setVariantB] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (stream.tokens) setOutput(stream.tokens);
  }, [stream.tokens]);

  const stats = useMemo(() => calculateTextStats(output), [output]);
  const options: GenerateOptions = { mode, language, tone, wordCount: length, audience, provider };

  async function generate() {
    if (!brief.trim()) return;
    setError("");
    setVariantA("");
    setVariantB("");
    const prompt = `Write ${mode} copy about: ${brief}\nTarget audience: ${audience || "general audience"}\nLanguage: ${language}\nTone: ${tone}\nLength: ${length}`;
    const result = await stream.generate("copy", prompt, options);
    if (result) {
      setOutput(result);
      saveHistory({ id: makeId(), module: "copy", prompt, result, createdAt: new Date().toISOString() });
      notify("Copy generated.");
    } else if (stream.error) setError(stream.error);
  }

  async function generateVariants() {
    if (!brief.trim()) return;
    setError("");
    const prompt = `Create two materially different ${mode} conversion variants about: ${brief}\nTarget audience: ${audience || "general audience"}\nLanguage: ${language}\nTone: ${tone}\nLength: ${length}\nLabel Variant A and Variant B with H1 headings, and do not repeat the same hook.`;
    const result = await stream.generate("copy", prompt, options);
    if (!result) return;
    const split = result.match(/#\s*(?:Variant\s*)?B\b/i);
    if (split?.index !== undefined) {
      setVariantA(result.slice(0, split.index).replace(/^#\s*(?:Variant\s*)?A\s*\n?/i, "").trim());
      setVariantB(result.slice(split.index).replace(/^#\s*(?:Variant\s*)?B\s*\n?/i, "").trim());
    } else {
      setVariantA(result);
      setVariantB("");
    }
  }

  async function regenerateSection() {
    if (!output || !selectedSection) return;
    const section = headingSections(output).find((item) => item.heading === selectedSection);
    if (!section) return;
    setError("");
    const prompt = `Regenerate only this ${mode} section. Keep the heading and return no other sections.\nHeading: ${section.heading}\nOriginal section:\n${section.body}\nFull article context:\n${output}\nTarget audience: ${audience || "general audience"}\nLanguage: ${language}\nTone: ${tone}`;
    const result = await stream.generate("copy", prompt, options);
    if (result) {
      const replacement = result.trim();
      const updated = output.replace(section.body, replacement);
      setOutput(updated);
      notify("Section regenerated.");
    }
  }

  const sections = headingSections(output);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold text-white sm:text-4xl">AI Copywriter</h1><p className="mt-3 max-w-2xl text-sm text-slate-400">Create structured, measurable copy across marketing and editorial formats.</p></div>
      <section className="glass rounded-2xl p-4 sm:p-6">
        <label htmlFor="copy-brief" className="mb-2 block text-sm font-medium text-slate-200">Creative brief</label>
        <textarea id="copy-brief" value={brief} onChange={(event) => setBrief(event.target.value)} maxLength={8000} className="input-dark min-h-32 resize-y p-4 text-sm" placeholder="Describe the product, offer, campaign goal, and key facts…" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-xs text-slate-400">Mode<select value={mode} onChange={(event) => setMode(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm">{["Blog", "Ad", "Email", "SEO Article", "Social Caption", "Product Description", "Landing Page Copy"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs text-slate-400">Language<select value={language} onChange={(event) => setLanguage(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm"><option>English</option><option>Hindi</option><option>Hinglish</option></select></label>
          <label className="text-xs text-slate-400">Tone<select value={tone} onChange={(event) => setTone(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm"><option>Professional</option><option>Casual</option><option>Funny</option><option>Persuasive</option><option>Bold</option></select></label>
          <label className="text-xs text-slate-400">Length<select value={length} onChange={(event) => setLength(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm"><option>Short</option><option>Medium</option><option>Long</option></select></label>
          <label className="text-xs text-slate-400">Target audience<input value={audience} onChange={(event) => setAudience(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm" placeholder="Independent designers…" /></label>
          <label className="text-xs text-slate-400">Provider<select value={provider} onChange={(event) => setProvider(event.target.value)} className="input-dark mt-2 h-11 px-3 text-sm"><option>Auto</option><option>Groq</option><option>Gemini</option><option>Demo</option></select></label>
        </div>
        {mode === "Email" && <p className="mt-3 text-xs text-slate-500">Email output includes Cold, Warm, or Nurture structure when specified in the brief.</p>}
        <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={stream.isStreaming || !brief.trim()} onClick={() => void generate()} className="btn-primary">{stream.isStreaming ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}{stream.isStreaming ? "Writing…" : "Generate copy"}</button>{stream.isStreaming && <button type="button" onClick={stream.cancel} className="btn-ghost">Stop</button>}<button type="button" disabled={stream.isStreaming || !brief.trim()} onClick={() => void generateVariants()} className="btn-ghost">A/B variants</button></div>
      </section>
      {(error || stream.error) && <div role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error || stream.error}</div>}
      {output && (
        <section className="glass mt-5 overflow-hidden rounded-2xl">
          <div className="grid gap-3 border-b border-white/[0.07] px-4 py-3 text-xs text-slate-400 sm:grid-cols-5"><span><strong className="block text-sm text-white">{stats.words}</strong>Words</span><span><strong className="block text-sm text-white">{stats.readingMinutes.toFixed(1)} min</strong>Reading time</span><span><strong className="block text-sm text-white">{stats.characters}</strong>Characters</span><span><strong className="block text-sm text-white">{stats.flesch}</strong>Flesch</span><span><strong className="block text-sm text-white">{stats.label}</strong>Readability</span></div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3"><label className="text-xs text-slate-400">Regenerate section<select value={selectedSection} onChange={(event) => setSelectedSection(event.target.value)} className="input-dark ml-2 h-9 max-w-[15rem] px-2 text-xs"><option value="">Select heading</option>{sections.map((section) => <option key={section.heading} value={section.heading}>{section.heading}</option>)}</select></label><div className="flex gap-2"><button type="button" disabled={!selectedSection || stream.isStreaming} onClick={() => void regenerateSection()} className="btn-ghost px-3 py-2 text-xs">Regenerate</button><button type="button" onClick={() => void copyText(output).then(() => notify("Copy copied.")).catch(() => notify("Clipboard access is unavailable.", "error"))} className="btn-ghost px-3 py-2 text-xs"><Copy size={13} />Copy</button><button type="button" onClick={() => downloadFile("ainpzr-copy.md", output, "text/markdown;charset=utf-8")} className="btn-ghost px-3 py-2 text-xs"><Download size={13} />MD</button><button type="button" onClick={() => downloadFile("ainpzr-copy.txt", output)} className="btn-ghost px-3 py-2 text-xs">TXT</button></div></div>
          <pre className="max-h-[38rem] overflow-auto whitespace-pre-wrap break-words p-5 text-sm leading-7 text-slate-200">{output}{stream.isStreaming && <span className="stream-cursor" />}</pre>
        </section>
      )}
      {(variantA || variantB) && <section className="mt-5 grid gap-4 lg:grid-cols-2"><article className="glass rounded-2xl p-5"><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold text-cyan-200">Variant A</h2><button type="button" onClick={() => { setOutput(variantA); notify("Variant A selected."); }} className="btn-ghost px-3 py-2 text-xs">Pick A</button></div><pre className="whitespace-pre-wrap text-sm leading-7 text-slate-300">{variantA}</pre></article><article className="glass rounded-2xl p-5"><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold text-cyan-200">Variant B</h2><button type="button" onClick={() => { setOutput(variantB); notify("Variant B selected."); }} className="btn-ghost px-3 py-2 text-xs">Pick B</button></div><pre className="whitespace-pre-wrap text-sm leading-7 text-slate-300">{variantB}</pre></article></section>}
    </div>
  );
}
