"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechStatus = "idle" | "speaking" | "paused";

export function useSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [currentWord, setCurrentWord] = useState(-1);
  const [boundarySupported, setBoundarySupported] = useState(true);
  const [error, setError] = useState("");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const updateVoices = () => setVoices(window.speechSynthesis.getVoices());
    updateVoices();
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback((text: string, voiceName: string, rate: number, pitch: number, volume: number) => {
    setError("");
    setCurrentWord(-1);
    setBoundarySupported(true);
    if (!("speechSynthesis" in window)) {
      setError("Speech playback is not supported by this browser.");
      return;
    }
    if (!text.trim()) {
      setError("Enter a script before starting playback.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((item) => item.name === voiceName);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    let receivedBoundary = false;
    utterance.onstart = () => setStatus("speaking");
    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      receivedBoundary = true;
      const before = text.slice(0, event.charIndex);
      const wordIndex = before.trim() ? before.trim().split(/\s+/).length : 0;
      setCurrentWord(wordIndex);
    };
    utterance.onend = () => {
      setStatus("idle");
      setCurrentWord(-1);
      if (!receivedBoundary) setBoundarySupported(false);
    };
    utterance.onerror = (event) => {
      setStatus("idle");
      if (event.error !== "canceled" && event.error !== "interrupted") setError(`Speech playback failed: ${event.error}.`);
    };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [voices]);

  const pause = useCallback(() => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }, []);
  const resume = useCallback(() => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.resume();
    setStatus("speaking");
  }, []);
  const stop = useCallback(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setStatus("idle");
    setCurrentWord(-1);
  }, []);

  return { voices, status, currentWord, boundarySupported, error, supported: typeof window !== "undefined" && "speechSynthesis" in window, speak, pause, resume, stop };
}
