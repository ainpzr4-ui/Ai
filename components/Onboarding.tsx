"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

const steps = [
  ["Choose a module", "Start with code, video, copy, design, social, affiliate, store, or voice."],
  ["Add your API keys", "Keys stay in this browser and are sent directly to your selected provider."],
  ["Describe the result", "Give the tool a clear idea, audience, tone, or format."],
  ["Generate and refine", "Stream live results, stop generation, copy, download, or run it again."],
];

export default function Onboarding() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  useEffect(() => {
    setOpen(localStorage.getItem("ainpzr:onboarding") !== "done");
  }, []);
  if (!open) return null;
  function finish() {
    localStorage.setItem("ainpzr:onboarding", "done");
    setOpen(false);
  }
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <section className="glass w-full max-w-md rounded-2xl p-6">
        <div className="flex justify-between"><span className="text-xs text-muted">{step + 1} / {steps.length}</span><button type="button" onClick={finish} aria-label="Close tour" className="icon-button h-8 w-8"><X size={16}/></button></div>
        <h2 id="tour-title" className="mt-5 text-2xl font-semibold text-text">{steps[step][0]}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{steps[step][1]}</p>
        <div className="mt-6 flex items-center justify-between">
          <button type="button" onClick={finish} className="text-sm text-muted">Skip</button>
          <button type="button" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)} className="btn-primary">{step === steps.length - 1 ? "Open workspace" : "Next"}</button>
        </div>
      </section>
    </div>
  );
}
