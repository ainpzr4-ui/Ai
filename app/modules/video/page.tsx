"use client";

import { useEffect, useState } from "react";
import { Copy, Download, ExternalLink, ImageIcon, LoaderCircle, Send, Sparkles } from "lucide-react";
import TimelinePreview from "@/components/TimelinePreview";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { copyText, downloadFile } from "@/lib/utils";
import { handoffImagePrompt, handoffVideoToSocial } from "@/lib/handoff";
import { parseSrt, toWebVtt } from "@/lib/srt";
import { saveHistory } from "@/lib/store";
import type { GenerateOptions } from "@/lib/prompt";
import { trackEvent } from "@/lib/analytics";

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function section(output: string, title: string) {
  const pattern = new RegExp(`(?:^|\\n)#{0,3}\\s*(?:\\d+[.)]\\s*)?${title}[\\s\\S]*?\\n([\\s\\S]*?)(?=\\n#{1,3}\\s*(?:\\d+[.)]\\s*)?[A-Z][A-Z\\s&-]{2,}|$)`, "i");
  const match = output.match(pattern);
  return match?.[1]?.trim() ?? "";
}

export default function VideoPage() {
  const stream = useStream();
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("YouTube Shorts");
  const [duration, setDuration] = useState(15);
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("Energetic");
  const [provider, setProvider] = useState("Auto");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    trackEvent("module_open", { module: "video" });
  }, []);

  useEffect(() => {
    if (stream.tokens) setOutput(stream.tokens);
  }, [stream.tokens]);

  const options: GenerateOptions = { platform, language, tone, duration: String(duration), provider };

  async function generate() {
    if (!topic.trim()) return;
    setError("");
    const prompt = `Create a full production package for: ${topic}\nPlatform: ${platform}\nDuration: ${duration} seconds\nLanguage: ${language}\nTone: ${tone}`;
    const result = await stream.generate("video", prompt, options);
    if (result) {
      setOutput(result);
      saveHistory({ id: makeId(), module: "video", prompt, result, createdAt: new Date().toISOString() });
      notify("Production package ready.");
    } else if (stream.error) setError(stream.error);
  }

  async function retryGeneration() {
    setError("");
    const result = await stream.retry();
    if (!result) return;
    setOutput(result);
    const prompt = `Create a full production package for: ${topic}\nPlatform: ${platform}\nDuration: ${duration} seconds\nLanguage: ${language}\nTone: ${tone}`;
    saveHistory({ id: makeId(), module: "video", prompt, result, createdAt: new Date().toISOString() });
    notify("Production package ready.");
  }

  const srtMatch = output.match(/(?:SRT SUBTITLES|SUBTITLES)[^\n]*\n([\s\S]*?)(?=\n#{1,6}\s*(?:THUMBNAIL|TITLE|6[.)]|7[.)])|$)/i);
  const srt = srtMatch?.[1]?.trim() ?? "";
  const cues = parseSrt(srt);
  const keywordText = section(output, "PEXELS KEYWORDS");
  const keywords = keywordText.split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
  const thumbnail = section(output, "THUMBNAIL PROMPT");
  const socialText = section(output, "TITLE, DESCRIPTION, AND HASHTAGS") || section(output, "TITLE");
  const fullPackage = output;

  function copyFull() {
    void copyText(fullPackage).then(() => notify("Full Markdown package copied.")).catch(() => notify("Clipboard access is unavailable.", "error"));
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold text-white sm:text-4xl">AI Video Engine</h1><p className="mt-3 max-w-2xl text-sm text-slate-400">Turn one idea into a complete short-form or long-form production package.</p></div>
      <section className="glass rounded-2xl p-4 sm:p-6">
        <label htmlFor="video-topic" className="mb-2 block text-sm font-medium text-slate-200">Video topic</label>
        <textarea id="video-topic" value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={4000} className="input-dark min-h-28 resize-y p-4 text-sm" placeholder="Five habits that make a small business look more professional…" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs text-slate-400">Platform<select className="input-dark mt-2 h-11 px-3 text-sm" value={platform} onChange={(event) => setPlatform(event.target.value)}><option>YouTube Shorts</option><option>Reels</option><option>Long-form</option></select></label>
          <label className="text-xs text-slate-400">Duration · {duration}s<input aria-label="Video duration" type="range" min="15" max="900" step="15" value={duration} onChange={(event) => setDuration(Number(event.target.value))} className="mt-4 block w-full accent-cyan-400" /></label>
          <label className="text-xs text-slate-400">Language<select className="input-dark mt-2 h-11 px-3 text-sm" value={language} onChange={(event) => setLanguage(event.target.value)}><option>English</option><option>Hindi</option><option>Hinglish</option></select></label>
          <label className="text-xs text-slate-400">Tone<select className="input-dark mt-2 h-11 px-3 text-sm" value={tone} onChange={(event) => setTone(event.target.value)}><option>Energetic</option><option>Cinematic</option><option>Educational</option><option>Documentary</option><option>Conversational</option></select></label>
          <label className="text-xs text-slate-400">Provider<select className="input-dark mt-2 h-11 px-3 text-sm" value={provider} onChange={(event) => setProvider(event.target.value)}><option>Auto</option><option>Groq</option><option>Gemini</option><option>Demo</option></select></label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={stream.isStreaming || !topic.trim()} onClick={() => void generate()} className="btn-primary">{stream.isStreaming ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}{stream.isStreaming ? "Producing…" : "Generate package"}</button>{stream.isStreaming && <button type="button" onClick={stream.cancel} className="btn-ghost">Stop</button>}</div>
      </section>
      {(error || stream.error) && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"><span>{error || stream.error}{stream.retryCountdown ? ` Retry available in ${stream.retryCountdown}s.` : ""}</span><button type="button" disabled={stream.retryCountdown > 0} onClick={() => void retryGeneration()} className="rounded-lg border border-rose-200/20 px-3 py-2 text-xs font-semibold disabled:opacity-50">{stream.retryCountdown ? `Retry in ${stream.retryCountdown}s` : "Retry"}</button></div>}
      {output && (
        <section className="mt-5 space-y-5">
          <TimelinePreview duration={duration} />
          <div className="glass overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-semibold text-white">Production package</h2><div className="flex flex-wrap gap-2"><button type="button" onClick={copyFull} className="btn-ghost px-3 py-2 text-xs"><Copy size={13} />Copy full package</button><button type="button" onClick={() => downloadFile("ainpzr-video-package.md", fullPackage, "text/markdown;charset=utf-8")} className="btn-ghost px-3 py-2 text-xs"><Download size={13} />MD</button><button type="button" onClick={() => downloadFile("ainpzr-subtitles.srt", srt)} className="btn-ghost px-3 py-2 text-xs">SRT</button><button type="button" onClick={() => downloadFile("ainpzr-subtitles.vtt", toWebVtt(cues), "text/vtt;charset=utf-8")} className="btn-ghost px-3 py-2 text-xs">VTT</button><button type="button" onClick={() => downloadFile("ainpzr-video-script.txt", fullPackage)} className="btn-ghost px-3 py-2 text-xs">TXT</button></div></div>
            <pre aria-live="polite" aria-atomic="false" className="max-h-[38rem] overflow-auto whitespace-pre-wrap break-words p-5 text-sm leading-7 text-slate-200">{output}{stream.isStreaming && <span className="stream-cursor" />}</pre>
          </div>
          <div className="glass rounded-2xl p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-white">Pexels visual search</h2>
            {keywords.length > 0 ? <div className="mt-3 flex flex-wrap gap-2">{keywords.map((keyword) => <a key={keyword} href={`https://www.pexels.com/search/${encodeURIComponent(keyword.trim())}/`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-2 text-xs text-cyan-200 hover:bg-white/5">{keyword}<ExternalLink size={12} /></a>)}</div> : <p className="mt-2 text-xs text-slate-500">Generate a package to populate Pexels keywords.</p>}
            <div className="mt-4 flex flex-wrap gap-2">{thumbnail && <button type="button" onClick={() => { handoffImagePrompt(thumbnail); notify("Thumbnail prompt sent to Image module."); }} className="btn-ghost text-xs"><ImageIcon size={14} />Send to Image</button>}<button type="button" disabled={!socialText} onClick={() => { handoffVideoToSocial(socialText); notify("Title and caption handed to Social module."); }} className="btn-ghost text-xs"><Send size={14} />Send to Social</button></div>
          </div>
          <p className="rounded-xl border border-amber-300/15 bg-amber-300/[0.06] px-4 py-3 text-xs leading-5 text-amber-100/80">Real video rendering and platform upload require a backend with FFmpeg and platform APIs. This package provides the complete production-ready planning and subtitle assets.</p>
        </section>
      )}
    </div>
  );
}
