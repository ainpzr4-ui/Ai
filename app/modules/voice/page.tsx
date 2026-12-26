"use client";

import { useState } from "react";
import { Download, Headphones, Pause, Play, RotateCcw, Sparkles, Square } from "lucide-react";
import { notify } from "@/components/Toast";
import { useSpeech } from "@/hooks/useSpeech";
import { useStream } from "@/hooks/useStream";
import { saveHistory } from "@/lib/store";
import { downloadFile } from "@/lib/utils";

const makeId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export default function VoicePage() {
  const speech = useSpeech();
  const stream = useStream();
  const [script, setScript] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [voiceName, setVoiceName] = useState("");
  const [topic, setTopic] = useState("");
  const [mood, setMood] = useState("Warm and optimistic");
  const [genre, setGenre] = useState("Ambient");
  const [bpm, setBpm] = useState(90);
  const [instruments, setInstruments] = useState("Soft piano, warm pads");
  const [generated, setGenerated] = useState("");
  const [generatedMode, setGeneratedMode] = useState("");
  const [error, setError] = useState("");
  const words = script.split(/(\s+)/);
  let spokenWord = 0;

  async function generate(mode: "hooks" | "outline" | "music") {
    setError("");
    setGenerated("");
    setGeneratedMode(mode);
    const request = mode === "music" ? `Create background music direction for ${topic || "a creator podcast"}.` : topic.trim() || script.trim() || "A practical, engaging creator podcast";
    const result = await stream.generate("voice", request, {
      mode, mood, genre, bpm: String(bpm), instruments,
    });
    if (!result) {
      if (stream.error) setError(stream.error);
      return;
    }
    setGenerated(result);
    setGeneratedMode(mode);
    saveHistory({ id: makeId(), module: "voice", prompt: request, result, createdAt: new Date().toISOString() });
    notify(mode === "hooks" ? "Five hooks generated." : mode === "outline" ? "Podcast outline generated." : "Music direction generated.");
  }

  function saveGeneratedAsScript() {
    if (!generated) return;
    setScript((current) => current ? `${current}\n\n${generated}` : generated);
    notify("Generated text added to your script.");
  }

  return <main className="mx-auto max-w-5xl">
    <header className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Voice &amp; Music Studio</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Shape spoken scripts, listen with browser voices, and plan music and podcast episodes.</p></header>
    <section className="glass rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-semibold text-foreground">Voice script</h2><span className="text-xs text-muted-foreground">{script.trim() ? script.trim().split(/\s+/).length : 0} words · {script.length} characters</span></div>
      <label htmlFor="voice-script" className="sr-only">Script to speak</label><textarea id="voice-script" value={script} onChange={(event) => setScript(event.target.value)} maxLength={30000} className="input-dark mt-3 min-h-44 w-full resize-y p-4 text-sm leading-7 text-foreground" placeholder="Write or paste the narration you want to hear…" />
      {script && <div aria-label="Script word highlighting" aria-live="off" className="mt-3 rounded-xl border border-[var(--border)] bg-black/[0.03] p-4 text-sm leading-7 text-foreground dark:bg-white/[0.02]">
        {words.map((part, index) => {
          if (!part.trim()) return <span key={index}>{part}</span>;
          const indexInSpeech = spokenWord++;
          return <span key={index} className={indexInSpeech === speech.currentWord ? "rounded bg-amber-300/60 text-slate-950" : ""}>{part}</span>;
        })}
      </div>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-muted-foreground">Browser voice<select aria-label="Speech synthesis voice" className="input-dark mt-2 h-11 px-3 text-sm text-foreground" value={voiceName} onChange={(event) => setVoiceName(event.target.value)}><option value="">Default voice</option>{speech.voices.map((voice) => <option key={`${voice.name}-${voice.lang}`} value={voice.name}>{voice.name} · {voice.lang}{voice.default ? " · default" : ""}</option>)}</select></label>
        <label className="text-xs font-medium text-muted-foreground">Speech rate · {rate.toFixed(1)}<input aria-label="Speech rate" type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" /></label>
        <label className="text-xs font-medium text-muted-foreground">Pitch · {pitch.toFixed(1)}<input aria-label="Speech pitch" type="range" min="0" max="2" step="0.1" value={pitch} onChange={(event) => setPitch(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" /></label>
        <label className="text-xs font-medium text-muted-foreground">Volume · {Math.round(volume * 100)}%<input aria-label="Speech volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" /></label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={!script.trim() || !speech.supported} onClick={() => speech.speak(script, voiceName, rate, pitch, volume)} className="btn-primary disabled:opacity-50"><Play size={15} />Play</button>
        <button type="button" disabled={speech.status !== "speaking"} onClick={speech.pause} className="btn-ghost disabled:opacity-50"><Pause size={15} />Pause</button>
        <button type="button" disabled={speech.status !== "paused"} onClick={speech.resume} className="btn-ghost disabled:opacity-50"><RotateCcw size={15} />Resume</button>
        <button type="button" disabled={speech.status === "idle"} onClick={speech.stop} className="btn-ghost disabled:opacity-50"><Square size={14} />Stop</button>
        <button type="button" disabled={!script} onClick={() => downloadFile("ainpzr-voice-script.txt", script)} className="btn-ghost"><Download size={15} />Download .txt</button>
        <span role="status" className="self-center text-xs text-muted-foreground">{speech.status === "speaking" ? "Playing" : speech.status === "paused" ? "Paused" : "Ready"}</span>
      </div>
      {speech.error && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{speech.error}</p>}
      {!speech.boundarySupported && <p className="mt-2 text-xs text-muted-foreground">This browser does not report speech word boundaries; playback continues without synchronized highlighting.</p>}
      {!speech.supported && <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">Browser speech playback is unavailable here.</p>}
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-4 sm:flex-row sm:items-center"><Headphones size={20} className="shrink-0 text-violet-800 dark:text-violet-300" /><div className="flex-1"><h3 className="text-sm font-semibold text-foreground">Need a downloadable audio file?</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Browser speech is playback only. Exportable MP3/WAV requires backend TTS, such as a secure ElevenLabs integration.</p></div><span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-muted-foreground">Backend upgrade path</span></div>
    </section>

    <section className="glass mt-5 rounded-2xl p-4 sm:p-6"><div className="flex items-center gap-2"><Sparkles size={17} className="text-violet-700 dark:text-violet-300" /><h2 className="text-base font-semibold text-foreground">Music &amp; podcast tools</h2></div>
      <label htmlFor="voice-topic" className="mt-3 block text-sm text-muted-foreground">Episode topic or audience<input id="voice-topic" className="input-dark mt-2 h-11 w-full px-3 text-foreground" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="A podcast about sustainable creative routines" /></label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-muted-foreground">Mood<select className="input-dark mt-2 h-11 px-3 text-foreground" value={mood} onChange={(event) => setMood(event.target.value)}>{["Warm and optimistic", "Calm and reflective", "Tense and cinematic", "Playful and bright", "Focused and minimal"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-sm text-muted-foreground">Genre<select className="input-dark mt-2 h-11 px-3 text-foreground" value={genre} onChange={(event) => setGenre(event.target.value)}>{["Ambient", "Lo-fi", "Cinematic", "Acoustic", "Electronic", "Orchestral"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-sm text-muted-foreground">Tempo · {bpm} BPM<input aria-label="Music tempo" type="range" min="50" max="160" step="1" value={bpm} onChange={(event) => setBpm(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" /></label>
        <label className="text-sm text-muted-foreground">Instruments<input className="input-dark mt-2 h-11 px-3 text-foreground" value={instruments} onChange={(event) => setInstruments(event.target.value)} placeholder="Piano, strings, soft percussion" /></label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={stream.isStreaming} className="btn-primary disabled:opacity-50" onClick={() => void generate("music")}>Generate music direction</button><button type="button" disabled={stream.isStreaming} className="btn-ghost disabled:opacity-50" onClick={() => void generate("outline")}>Generate podcast outline</button><button type="button" disabled={stream.isStreaming} className="btn-ghost disabled:opacity-50" onClick={() => void generate("hooks")}>Generate 5 hook lines</button></div>
      {stream.isStreaming && <p className="mt-3 text-sm text-muted-foreground">Generating with shared AI streaming…</p>}
      {(error || stream.error) && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{error || stream.error}</p>}
      {(generated || stream.tokens) && <div className="mt-4 rounded-xl border border-[var(--border)] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold text-foreground">{generatedMode === "hooks" ? "Five audio hooks" : generatedMode === "outline" ? "Podcast outline" : "Background music direction"}</h3><div className="flex gap-2"><button type="button" disabled={stream.isStreaming} onClick={saveGeneratedAsScript} className="btn-ghost px-3 py-2 text-xs disabled:opacity-50">Add to script</button><button type="button" disabled={stream.isStreaming} onClick={() => downloadFile(`voice-${generatedMode}.txt`, generated)} className="btn-ghost px-3 py-2 text-xs disabled:opacity-50"><Download size={13} />TXT</button></div></div><pre className="mt-3 whitespace-pre-wrap text-sm leading-6 text-foreground">{generated || stream.tokens}{stream.isStreaming && <span className="stream-cursor" aria-label="Generating" />}</pre></div>}
    </section>
  </main>;
}
