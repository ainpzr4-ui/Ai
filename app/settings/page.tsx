"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eye, EyeOff, KeyRound, RotateCcw, Upload } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { notify } from "@/components/Toast";
import { exportUserData, getFirstUseDate, importUserData, resetWorkspace } from "@/lib/store";
import { downloadFile } from "@/lib/utils";
import { clearKeys, getKeys, setKey, type ProviderKey } from "@/lib/keys";
import { groqCompletion } from "@/lib/groq";
import { geminiCompletion } from "@/lib/gemini";
import { trackEvent } from "@/lib/analytics";

export default function SettingsPage() {
  const [values, setValues] = useState<Record<ProviderKey,string>>({ groq:"", gemini:"", pexels:"" });
  const [visible, setVisible] = useState<Partial<Record<ProviderKey,boolean>>>({});
  const [testing, setTesting] = useState<ProviderKey|null>(null);
  const [firstUse, setFirstUse] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const keys = getKeys();
    setValues({ groq:keys.groq ?? "", gemini:keys.gemini ?? "", pexels:keys.pexels ?? "" });
    setFirstUse(getFirstUseDate());
  }, []);
  async function test(provider: ProviderKey) {
    if (!values[provider].trim()) { notify("Enter a key before testing.", "error"); return; }
    setKey(provider, values[provider]);
    trackEvent("key_saved", { provider });
    setTesting(provider);
    try {
      if (provider === "groq") await groqCompletion("Reply with OK.", "Test");
      else if (provider === "gemini") await geminiCompletion("Reply with OK.", "Test");
      else {
        const response = await fetch("https://api.pexels.com/v1/search?query=nature&per_page=1", { headers:{ Authorization:values[provider] } });
        if (!response.ok) throw new Error(`Pexels request failed (${response.status}).`);
      }
      notify(`${provider[0].toUpperCase()}${provider.slice(1)} key connected.`);
    } catch (reason) { notify(reason instanceof Error ? reason.message : "The key test failed.", "error"); }
    finally { setTesting(null); window.dispatchEvent(new Event("ainpzr:keys-updated")); }
  }
  function saveKeys() {
    (["groq","gemini","pexels"] as ProviderKey[]).forEach((provider) => setKey(provider, values[provider]));
    trackEvent("key_saved");
    notify("API keys saved on this device.");
    window.dispatchEvent(new Event("ainpzr:keys-updated"));
  }
  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      importUserData(JSON.parse(await file.text()) as unknown);
      trackEvent("backup_import");
      notify("Workspace backup imported.");
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Could not import that backup.", "error");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Workspace</p>
      <h1 className="mt-2 text-3xl font-semibold text-text">Settings & data</h1>
      <p className="mt-3 text-sm leading-6 text-muted">Configure provider keys and manage a portable backup of local workspace content.</p>
      <section className="glass mt-7 rounded-2xl p-5">
        <h2 className="flex items-center gap-2 font-semibold text-text"><KeyRound size={17} className="text-violet-300" />Provider keys</h2>
        <p className="mt-2 text-sm text-muted">XOR + Base64 obfuscation in localStorage is <strong>not encryption</strong>. Keys are never exported.</p>
        <div className="mt-5 space-y-4">
          {(["groq","gemini","pexels"] as ProviderKey[]).map((provider) => (
            <label key={provider} className="block text-sm font-medium capitalize text-text">{provider} API key
              <span className="mt-2 flex gap-2"><input type={visible[provider]?"text":"password"} autoComplete="off" value={values[provider]} onChange={(event)=>setValues({...values,[provider]:event.target.value})} className="input-dark h-11 min-w-0 flex-1 px-3 text-sm" placeholder={`Enter ${provider} key`} />
              <button type="button" onClick={()=>setVisible({...visible,[provider]:!visible[provider]})} className="icon-button border border-[var(--border)]" aria-label={`${visible[provider]?"Hide":"Show"} ${provider} key`}>{visible[provider]?<EyeOff size={16}/>:<Eye size={16}/>}</button>
              <button type="button" disabled={testing!==null} onClick={()=>void test(provider)} className="btn-ghost px-3 py-2">{testing===provider?"Testing…":"Test Key"}</button></span>
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-between gap-3"><button type="button" onClick={()=>{clearKeys();setValues({groq:"",gemini:"",pexels:""});window.dispatchEvent(new Event("ainpzr:keys-updated"));notify("Saved API keys cleared.");}} className="text-sm text-rose-400">Clear keys</button><button type="button" onClick={saveKeys} className="btn-primary">Save</button></div>
      </section>
      <section className="glass mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-text">Theme</h2>
        <p className="mt-2 text-sm text-muted">Choose Dark, Light, or follow your system preference.</p>
        <div className="mt-4"><ThemeToggle /></div>
      </section>
      <section className="glass mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-text">Backup & restore</h2>
        <p className="mt-2 text-sm text-muted">Export local content, generation history, saved links, products, and drafts as JSON. Provider keys are intentionally excluded.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => { trackEvent("backup_export"); downloadFile("ainpzr-backup.json", JSON.stringify(exportUserData(), null, 2), "application/json"); }} className="btn-ghost"><Download size={15} />Export JSON</button>
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost"><Upload size={15} />Import JSON</button>
          <button type="button" onClick={() => { resetWorkspace(); notify("Workspace reset. Provider keys and local content cleared."); window.location.reload(); }} className="btn-ghost text-rose-400"><RotateCcw size={15}/>Reset workspace</button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(event) => void importBackup(event.target.files?.[0])} />
        </div>
      </section>
      <section className="glass mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-text">Onboarding tour</h2>
        <p className="mt-2 text-sm text-muted">Take the quick tour again to revisit the workspace basics.</p>
        <button type="button" onClick={() => { window.dispatchEvent(new Event("ainpzr:onboarding-replay")); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="btn-ghost mt-4">Replay tour</button>
      </section>
      <section className="glass mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-text">Keyboard shortcuts</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {[["Code","G then C"],["Video","G then V"],["Image","G then I"],["Copywriter","G then W"],["Social","G then S"],["Affiliate","G then A"],["Store","G then P"],["Voice","G then M"],["Command palette","Ctrl / ⌘ + K"],["Toggle theme","T"],["Shortcuts","?"],["Close dialog","Esc"]].map(([name,key]) => <div key={name} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2"><dt className="text-muted">{name}</dt><dd><kbd className="rounded border border-[var(--border)] px-2 py-1 text-xs text-text">{key}</kbd></dd></div>)}
        </dl>
      </section>
      <section className="glass mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-text">About</h2>
        <p className="mt-2 text-sm text-muted">Ainpzr v1.0.0 · First use: {firstUse || "—"}</p>
        <div className="mt-3 flex gap-4 text-sm"><a className="text-violet-300" href="/privacy">Privacy</a><a className="text-violet-300" href="/terms">Terms</a></div>
      </section>
    </div>
  );
}
