"use client";

import { useRef, useState } from "react";
import { Download, KeyRound, Upload } from "lucide-react";
import SettingsModal from "@/components/SettingsModal";
import { notify } from "@/components/Toast";
import { exportUserData, importUserData } from "@/lib/store";
import { downloadFile } from "@/lib/utils";

export default function SettingsPage() {
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      importUserData(JSON.parse(await file.text()) as unknown);
      notify("Workspace backup imported.");
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Could not import that backup.", "error");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Workspace</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">Settings & data</h1>
      <p className="mt-3 text-sm leading-6 text-slate-400">Configure your direct-to-provider API keys and manage a portable backup of local workspace content.</p>
      <section className="glass mt-7 rounded-2xl p-5">
        <h2 className="flex items-center gap-2 font-semibold text-white"><KeyRound size={17} className="text-cyan-300" />Provider keys</h2>
        <p className="mt-2 text-sm text-slate-400">Keys stay in local browser storage and are not included in workspace backups.</p>
        <button type="button" onClick={() => setOpen(true)} className="mt-4 rounded-lg bg-cyan-300/10 px-4 py-2.5 text-sm font-medium text-cyan-100">Manage API keys</button>
      </section>
      <section className="glass mt-4 rounded-2xl p-5">
        <h2 className="font-semibold text-white">Backup & restore</h2>
        <p className="mt-2 text-sm text-slate-400">Export local content, generation history, saved links, products, and drafts as JSON. Provider keys are intentionally excluded.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadFile("ainpzr-backup.json", JSON.stringify(exportUserData(), null, 2), "application/json")} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-200"><Download size={15} />Export JSON</button>
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-200"><Upload size={15} />Import JSON</button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(event) => void importBackup(event.target.files?.[0])} />
        </div>
      </section>
      <SettingsModal open={open} onClose={() => { setOpen(false); window.dispatchEvent(new Event("ainpzr:keys-updated")); }} />
    </div>
  );
}
