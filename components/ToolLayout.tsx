"use client";

import { useState } from "react";
import { Check, Clipboard, Download, LoaderCircle, Sparkles } from "lucide-react";
import CodeView from "@/components/CodeView";
import type { GenerateOptions, ModuleId } from "@/lib/prompt";
import type { ReactNode } from "react";

type Props = {
  module: ModuleId;
  title: string;
  description: string;
  prompt: string;
  setPrompt: (value: string) => void;
  options: GenerateOptions;
  setOptions: (value: GenerateOptions) => void;
  output: string;
  demo: boolean;
  loading: boolean;
  error: string;
  imageUrl?: string;
  onGenerate: () => void;
  children?: ReactNode;
};

const optionFields: Partial<Record<ModuleId, { key: keyof GenerateOptions; label: string; values: string[] }[]>> = {
  code: [{ key: "language", label: "Language / stack", values: ["TypeScript", "JavaScript", "Python", "HTML & CSS", "React", "Next.js"] }],
  video: [{ key: "language", label: "Language", values: ["English", "Hindi", "Hinglish"] }, { key: "tone", label: "Video style", values: ["Cinematic", "Educational", "Energetic", "Documentary"] }],
  copy: [{ key: "language", label: "Language", values: ["English", "Hindi", "Hinglish"] }, { key: "tone", label: "Tone", values: ["Friendly", "Professional", "Persuasive", "Playful"] }],
  social: [{ key: "platform", label: "Platform", values: ["YouTube", "Facebook", "Instagram"] }, { key: "tone", label: "Tone", values: ["Friendly", "Professional", "Playful", "Inspirational"] }],
  affiliate: [{ key: "tone", label: "Campaign tone", values: ["Helpful", "Trustworthy", "Persuasive"] }],
  store: [{ key: "language", label: "Language", values: ["English", "Hindi", "Hinglish"] }],
  voice: [{ key: "language", label: "Language", values: ["English", "Hindi", "Hinglish"] }, { key: "tone", label: "Voice style", values: ["Warm", "Energetic", "Calm", "Conversational"] }],
};

export default function ToolLayout(props: Props) {
  const [copied, setCopied] = useState(false);
  const fields = optionFields[props.module] ?? [];
  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(props.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      window.alert("Clipboard access is unavailable in this browser.");
    }
  }
  function downloadOutput() {
    const file = new Blob([props.output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${props.module}-output.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-7">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300"><Sparkles size={14} /> Ainpzr studio</p>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{props.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">{props.description}</p>
      </div>
      <section className="glass rounded-2xl p-4 shadow-glow sm:p-6">
        <label htmlFor="prompt" className="mb-2 block text-sm font-medium text-slate-200">What would you like to create?</label>
        <textarea
          id="prompt"
          className="input-dark min-h-36 resize-y p-4 text-sm leading-6"
          placeholder="Describe your idea, audience, and any details to include…"
          value={props.prompt}
          onChange={(event) => props.setPrompt(event.target.value)}
          maxLength={8000}
        />
        <div className="mt-1 flex justify-end text-xs text-slate-600">{props.prompt.length}/8000</div>
        {fields.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="text-xs font-medium text-slate-400">
                {field.label}
                <select
                  className="input-dark mt-2 h-11 px-3 text-sm"
                  value={props.options[field.key] ?? field.values[0]}
                  onChange={(event) => props.setOptions({ ...props.options, [field.key]: event.target.value })}
                >
                  {field.values.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            ))}
          </div>
        )}
        {props.children}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={props.onGenerate} disabled={props.loading || !props.prompt.trim()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
            {props.loading ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}
            {props.loading ? "Creating…" : "Generate"}
          </button>
          <span className="text-xs text-slate-500">Demo mode is available when AI keys are not configured.</span>
        </div>
      </section>
      {props.error && <div role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{props.error}</div>}
      {props.output && (
        <section className="glass mt-5 overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">Your result</h2>
              {props.demo && <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-200">Demo output</span>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={copyOutput} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5">{copied ? <Check size={14} /> : <Clipboard size={14} />}{copied ? "Copied" : "Copy"}</button>
              <button type="button" onClick={downloadOutput} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"><Download size={14} />Download</button>
            </div>
          </div>
          {props.module === "code" ? <CodeView code={props.output} /> : <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap break-words p-5 text-sm leading-7 text-slate-200">{props.output}</pre>}
          {props.imageUrl && (
            <div className="border-t border-white/[0.07] p-4 sm:p-5">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">Generated image preview</p>
              {/* Pollinations hosts the generated image; loading and generation remain client-side. */}
              <img src={props.imageUrl} alt={props.prompt} className="max-h-[34rem] w-full rounded-xl bg-black/30 object-contain" />
              <a href={props.imageUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm text-cyan-300 hover:text-cyan-200">Open image in new tab</a>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
