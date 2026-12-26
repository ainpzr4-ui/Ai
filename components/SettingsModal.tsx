"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Trash2, X } from "lucide-react";
import { getKeys, setKey, clearKeys, type ProviderKey } from "@/lib/keys";
import { geminiCompletion } from "@/lib/gemini";
import { groqCompletion } from "@/lib/groq";
import { notify } from "@/components/Toast";
import { useFocusTrap } from "@/hooks/useFocusTrap";

const providers: Array<{ key: ProviderKey; label: string; hint: string }> = [
  { key: "groq", label: "Groq API key", hint: "console.groq.com · powers text generation" },
  { key: "gemini", label: "Gemini API key", hint: "aistudio.google.com · alternative text provider" },
  { key: "pexels", label: "Pexels API key", hint: "pexels.com/api · optional image search" },
];

export default function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [values, setValues] = useState<Record<ProviderKey, string>>({ groq: "", gemini: "", pexels: "" });
  const [visible, setVisible] = useState<Partial<Record<ProviderKey, boolean>>>({});
  const [testing, setTesting] = useState<ProviderKey | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(open, dialogRef);
  useEffect(() => {
    if (open) setValues({ groq: getKeys().groq ?? "", gemini: getKeys().gemini ?? "", pexels: getKeys().pexels ?? "" });
  }, [open]);
  if (!open) return null;
  function save() {
    providers.forEach(({ key }) => setKey(key, values[key]));
    notify("API keys saved on this device.");
    onClose();
  }
  async function test(key: ProviderKey) {
    setKey(key, values[key]);
    if (!values[key].trim()) {
      notify("Enter a key before testing.", "error");
      return;
    }
    setTesting(key);
    try {
      if (key === "groq") await groqCompletion("Reply with the single word OK.", "Test connection");
      else if (key === "gemini") await geminiCompletion("Reply with the single word OK.", "Test connection");
      else {
        const response = await fetch("https://api.pexels.com/v1/search?query=nature&per_page=1", { headers: { Authorization: values[key] } });
        if (!response.ok) throw new Error(`Pexels request failed (${response.status}).`);
      }
      notify(`${providers.find((provider) => provider.key === key)?.label} connected.`);
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "The key test failed.", "error");
    } finally {
      setTesting(null);
    }
  }
  function clear() {
    clearKeys();
    setValues({ groq: "", gemini: "", pexels: "" });
    notify("Saved API keys cleared.");
  }
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="settings-heading" tabIndex={-1} className="glass w-full max-w-xl rounded-2xl p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-300"><KeyRound size={14} /> Private settings</p><h2 id="settings-heading" className="mt-2 text-xl font-semibold text-white">Bring your own API keys</h2></div>
          <button type="button" aria-label="Close settings" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18} /></button>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">Keys are stored in this browser and sent directly to the provider when you generate or test. Base64 storage is obfuscation, not encryption. Never use a shared device.</p>
        <div className="mt-5 space-y-4">
          {providers.map(({ key, label, hint }) => (
            <label key={key} className="block text-sm font-medium text-slate-200">{label}
              <span className="mt-1 block text-xs font-normal text-slate-500">{hint}</span>
              <span className="mt-2 flex gap-2">
                <input aria-label={label} autoComplete="off" type={visible[key] ? "text" : "password"} value={values[key]} onChange={(event) => setValues({ ...values, [key]: event.target.value })} className="input-dark h-11 min-w-0 flex-1 px-3 text-sm" placeholder="Paste key" />
                <button type="button" onClick={() => setVisible({ ...visible, [key]: !visible[key] })} aria-label={`${visible[key] ? "Hide" : "Show"} ${label}`} className="rounded-lg border border-white/10 px-3 text-slate-300">{visible[key] ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                <button type="button" disabled={testing !== null} onClick={() => void test(key)} className="inline-flex items-center gap-1 rounded-lg border border-cyan-300/20 px-3 text-xs text-cyan-100 disabled:opacity-50">{testing === key ? "Testing…" : <><Check size={14} />Test</>}</button>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <button type="button" onClick={clear} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-300 hover:bg-rose-400/10"><Trash2 size={15} />Clear keys</button>
          <div className="flex gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300">Cancel</button><button type="button" onClick={save} className="rounded-lg bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950">Save keys</button></div>
        </div>
      </section>
    </div>
  );
}
