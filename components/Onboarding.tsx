"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "ainpzr:onboarding:v1";
const steps = [
  ["Choose a module", "Start with code, video, copy, design, social, affiliate, store, or voice."],
  ["Add your API keys", "Keys stay in this browser and are sent directly to your selected provider."],
  ["Describe the result", "Give the tool a clear idea, audience, tone, or format."],
  ["Generate and refine", "Stream live results, stop generation, copy, download, or run it again."],
];

export default function Onboarding() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setMounted(true);
    if (window.localStorage.getItem(STORAGE_KEY) !== "true" && !window.location.pathname.includes("/modules/")) setOpen(true);
    const replay = () => {
      if (window.location.pathname.includes("/modules/")) return;
      window.localStorage.removeItem(STORAGE_KEY);
      setStep(0);
      setOpen(true);
    };
    window.addEventListener("ainpzr:onboarding-replay", replay);
    return () => window.removeEventListener("ainpzr:onboarding-replay", replay);
  }, []);

  useEffect(() => {
    if (pathname?.includes("/modules/")) {
      window.localStorage.setItem(STORAGE_KEY, "true");
      setOpen(false);
    }
  }, [pathname]);

  function finish() {
    window.localStorage.setItem(STORAGE_KEY, "true");
    setOpen(false);
  }

  if (!mounted || !open) return null;
  return (
    <aside className="fixed bottom-20 right-4 z-[55] w-[min(24rem,calc(100vw-2rem))] sm:bottom-6" aria-labelledby="tour-title" aria-live="polite">
      <section className="glass rounded-2xl p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted">{step + 1} / {steps.length} · Quick tour</span>
          <button type="button" onClick={finish} className="text-xs text-muted hover:text-text">Skip tour</button>
        </div>
        <h2 id="tour-title" className="mt-3 text-lg font-semibold text-text">{steps[step][0]}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{steps[step][1]}</p>
        <div className="mt-4 flex items-center justify-between">
          <button type="button" onClick={finish} className="text-sm text-muted hover:text-text">Done</button>
          <button type="button" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)} className="btn-primary px-4 py-2">
            {step === steps.length - 1 ? "Finish tour" : "Next"}
          </button>
        </div>
      </section>
    </aside>
  );
}
