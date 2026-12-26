"use client";

import { useEffect, useState } from "react";
import { Copy, Download, Link2, LoaderCircle, Save, Search, Sparkles, Star } from "lucide-react";
import CodeView from "@/components/CodeView";
import CodePreview from "@/components/CodePreview";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { copyText, downloadFile } from "@/lib/utils";
import { getCodeSnippets, removeCodeSnippet, saveCodeSnippet, saveHistory, type CodeSnippet } from "@/lib/store";
import type { GenerateOptions } from "@/lib/prompt";
import { trackEvent } from "@/lib/analytics";

const languages = ["JavaScript", "TypeScript", "Python", "HTML/CSS", "React", "Next.js", "SQL", "Bash"];
type Tab = "Code" | "Preview" | "Explain" | "Tests";

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function extension(language: string) {
  if (language === "JavaScript") return "js";
  if (language === "TypeScript" || language === "React") return "tsx";
  if (language === "Next.js") return "tsx";
  if (language === "Python") return "py";
  if (language === "HTML/CSS") return "html";
  if (language === "SQL") return "sql";
  if (language === "Bash") return "sh";
  return "txt";
}

function extractCode(output: string) {
  const fence = output.match(/```(?:[a-zA-Z]*)?\n([\s\S]*?)```/);
  return fence ? fence[1].trim() : output.trim();
}

function section(output: string, name: "Explain" | "Tests") {
  const match = output.match(new RegExp(`(?:^|\\n)#{0,3}\\s*${name}[\\s\\S]*?\\n([\\s\\S]*?)(?=\\n#{1,3}\\s|$)`, "i"));
  return match?.[1]?.trim() ?? (name === "Explain" ? "Generate an explanation to analyze this implementation." : "Generate tests to verify this implementation.");
}

export default function CodePage() {
  const stream = useStream();
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("TypeScript");
  const [provider, setProvider] = useState("Auto");
  const [model, setModel] = useState("Llama 3.3 70B");
  const [tab, setTab] = useState<Tab>("Code");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [snippetSearch, setSnippetSearch] = useState("");

  useEffect(() => {
    trackEvent("module_open", { module: "code" });
    setSnippets(getCodeSnippets());
    const shared = new URLSearchParams(window.location.search).get("prompt");
    if (shared) {
      try { setPrompt(decodeURIComponent(atob(shared))); } catch { /* Ignore malformed shared prompts. */ }
    }
  }, []);

  const options: GenerateOptions = { language, provider, model };

  async function generate() {
    if (!prompt.trim()) return;
    setError("");
    setTab("Code");
    const result = await stream.generate("code", prompt, options);
    if (result) {
      setOutput(result);
      saveHistory({ id: makeId(), module: "code", prompt, result, createdAt: new Date().toISOString() });
      notify("Code generation complete.");
    } else if (stream.error) {
      setError(stream.error);
    }
  }

  async function retryGeneration() {
    setError("");
    const result = await stream.retry();
    if (!result) return;
    setOutput(result);
    saveHistory({ id: makeId(), module: "code", prompt, result, createdAt: new Date().toISOString() });
    notify("Code generation complete.");
  }

  async function quickAction(action: "Refactor" | "Optimize" | "Add Comments" | "Fix Bugs") {
    const code = extractCode(output);
    if (!code) return;
    setError("");
    const result = await stream.generate("code", `${action} the following ${language} code. Preserve behavior and return the improved implementation first, followed by a short explanation.\n\n${code}`, options);
    if (result) {
      setOutput(result);
      setTab("Code");
      notify(`${action} complete.`);
    }
  }

  async function share() {
    const encoded = btoa(encodeURIComponent(prompt));
    const url = new URL(window.location.href);
    url.searchParams.set("prompt", encoded);
    try { await copyText(url.toString()); notify("Shareable prompt URL copied."); } catch { notify("Clipboard access is unavailable.", "error"); }
  }

  function saveSnippet() {
    if (!output) return;
    const item: CodeSnippet = { id: makeId(), title: prompt.slice(0, 70) || "Untitled snippet", language, prompt, code: extractCode(output), favorite: false, createdAt: new Date().toISOString() };
    setSnippets(saveCodeSnippet(item));
    notify("Snippet saved.");
  }

  const filtered = snippets.filter((item) => `${item.title} ${item.prompt} ${item.language}`.toLowerCase().includes(snippetSearch.toLowerCase()));
  const code = extractCode(output);
  const tokenCount = output.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold text-white sm:text-4xl">AI Code Builder</h1><p className="mt-3 max-w-2xl text-sm text-slate-400">Generate, preview, explain, test, and refine production-ready code.</p></div>
      <section className="glass rounded-2xl p-4 sm:p-6">
        <label htmlFor="code-prompt" className="mb-2 block text-sm font-medium text-slate-200">Describe the implementation</label>
        <textarea id="code-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={8000} placeholder="Build a drag-and-drop Kanban board with TypeScript and local persistence…" className="input-dark min-h-36 resize-y p-4 text-sm leading-6" />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-slate-400">Language / stack<select className="input-dark mt-2 h-11 px-3 text-sm" value={language} onChange={(event) => setLanguage(event.target.value)}>{languages.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs text-slate-400">AI provider<select className="input-dark mt-2 h-11 px-3 text-sm" value={provider} onChange={(event) => setProvider(event.target.value)}>{["Auto", "Groq", "Gemini", "Demo"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs text-slate-400">Model<select className="input-dark mt-2 h-11 px-3 text-sm" value={model} onChange={(event) => setModel(event.target.value)}>{["Llama 3.3 70B", "Llama 3.1 8B", "Gemini 2.0 Flash", "Demo"].map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" disabled={stream.isStreaming || !prompt.trim()} onClick={() => void generate()} className="btn-primary">{stream.isStreaming ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}{stream.isStreaming ? "Building…" : "Generate code"}</button>
          {stream.isStreaming && <button type="button" onClick={stream.cancel} className="btn-ghost">Stop</button>}
          <button type="button" onClick={() => void share()} disabled={!prompt.trim()} className="btn-ghost"><Link2 size={15} />Share prompt</button>
        </div>
      </section>
      {(error || stream.error) && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"><span>{error || stream.error}{stream.retryCountdown ? ` Retry available in ${stream.retryCountdown}s.` : ""}</span><button type="button" disabled={stream.retryCountdown > 0} onClick={() => void retryGeneration()} className="rounded-lg border border-rose-200/20 px-3 py-2 text-xs font-semibold disabled:opacity-50">{stream.retryCountdown ? `Retry in ${stream.retryCountdown}s` : "Retry"}</button></div>}
      {output && (
        <section className="glass mt-5 overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
            <div className="flex gap-1 overflow-x-auto">{(["Code", "Preview", "Explain", "Tests"] as Tab[]).map((item) => <button key={item} type="button" onClick={() => setTab(item)} aria-selected={tab === item} className={`rounded-lg px-3 py-2 text-xs font-semibold ${tab === item ? "bg-cyan-300/10 text-cyan-200" : "text-slate-400 hover:bg-white/5"}`}>{item}</button>)}</div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500"><span>{tokenCount} tokens</span><button type="button" onClick={() => void copyText(code).then(() => notify("Code copied.")).catch(() => notify("Clipboard access is unavailable.", "error"))} className="btn-ghost px-2.5 py-2"><Copy size={13} />Copy</button><button type="button" onClick={() => downloadFile(`ainpzr-code.${extension(language)}`, code)} className="btn-ghost px-2.5 py-2"><Download size={13} />Download</button><button type="button" onClick={saveSnippet} className="btn-ghost px-2.5 py-2"><Save size={13} />Save</button></div>
          </div>
          {tab === "Code" && <CodeView code={code} />}
          {tab === "Preview" && <CodePreview code={code} language={language} />}
          {tab === "Explain" && <pre className="min-h-72 whitespace-pre-wrap p-5 text-sm leading-7 text-slate-300">{section(output, "Explain")}</pre>}
          {tab === "Tests" && <pre className="min-h-72 whitespace-pre-wrap p-5 text-sm leading-7 text-slate-300">{section(output, "Tests")}</pre>}
          <div className="flex flex-wrap gap-2 border-t border-white/[0.07] p-4">{(["Refactor", "Optimize", "Add Comments", "Fix Bugs"] as const).map((action) => <button key={action} type="button" disabled={stream.isStreaming} onClick={() => void quickAction(action)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5">{action}</button>)}</div>
        </section>
      )}
      <section className="glass mt-5 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-semibold text-white">Snippet history</h2><label className="relative w-full sm:w-64"><Search className="absolute left-3 top-3 text-slate-500" size={15} /><input aria-label="Search snippets" value={snippetSearch} onChange={(event) => setSnippetSearch(event.target.value)} className="input-dark h-10 pl-9 pr-3 text-sm" placeholder="Search snippets…" /></label></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{filtered.map((item) => <article key={item.id} className="rounded-xl border border-white/[0.07] p-3"><div className="flex items-start justify-between gap-2"><div><p className="text-xs text-cyan-300">{item.language}</p><p className="mt-1 line-clamp-2 text-sm font-medium text-slate-200">{item.title}</p></div><div className="flex gap-1"><button type="button" aria-label="Favorite snippet" onClick={() => setSnippets(saveCodeSnippet({ ...item, favorite: !item.favorite }))}><Star size={15} fill={item.favorite ? "currentColor" : "none"} className={item.favorite ? "text-amber-300" : "text-slate-500"} /></button><button type="button" aria-label="Delete snippet" onClick={() => setSnippets(removeCodeSnippet(item.id))} className="text-slate-500 hover:text-rose-300">×</button></div></div><button type="button" onClick={() => { setPrompt(item.prompt); setLanguage(item.language); setOutput(item.code); setTab("Code"); }} className="mt-3 text-xs text-cyan-300">Reuse snippet</button></article>)}</div>
        {filtered.length === 0 && <p className="mt-4 text-sm text-slate-500">No saved snippets yet.</p>}
      </section>
    </div>
  );
}
