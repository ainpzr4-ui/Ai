"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GenerateOptions, ModuleId } from "@/lib/prompt";
import { streamContent } from "@/lib/groq";
import { trackEvent } from "@/lib/analytics";
import { ProviderError } from "@/lib/stream";
import { retryDelayMs } from "@/lib/rateLimit";

export function useStream() {
  const [tokens, setTokens] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const [retryCountdown, setRetryCountdown] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);
  const requestRef = useRef<{ module: ModuleId; prompt: string; options: GenerateOptions } | null>(null);
  const attemptRef = useRef(0);

  const cancel = useCallback(() => {
    if (controllerRef.current) trackEvent("generation_cancelled");
    controllerRef.current?.abort();
    setRetryCountdown(0);
  }, []);

  const reset = useCallback(() => {
    setTokens("");
    setError("");
    setRetryCountdown(0);
  }, []);

  const run = useCallback(async (module: ModuleId, prompt: string, options: GenerateOptions) => {
    cancel();
    const controller = new AbortController();
    controllerRef.current = controller;
    setTokens("");
    setError("");
    setRetryCountdown(0);
    setIsStreaming(true);
    trackEvent("generation_started", { module });
    try {
      let result = "";
      for await (const token of streamContent(module, prompt, options, controller.signal)) {
        if (controller.signal.aborted) break;
        result += token;
        setTokens(result);
      }
      if (result) {
        attemptRef.current = 0;
        trackEvent("generation_complete", { module });
      }
      return result;
    } catch (reason) {
      if (!controller.signal.aborted) {
        const status = reason instanceof ProviderError ? reason.status : 0;
        const delay = retryDelayMs(status, reason instanceof ProviderError ? reason.retryAfter : null, attemptRef.current);
        attemptRef.current += 1;
        setRetryCountdown(Math.ceil(delay / 1000));
        setError(status === 429 ? "The provider is receiving too many requests." : "The response stream was interrupted. You can retry safely.");
      }
      return "";
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setIsStreaming(false);
      }
    }
  }, [cancel]);

  const generate = useCallback((module: ModuleId, prompt: string, options: GenerateOptions) => {
    requestRef.current = { module, prompt, options };
    attemptRef.current = 0;
    return run(module, prompt, options);
  }, [run]);

  const retry = useCallback(() => {
    const request = requestRef.current;
    if (!request || retryCountdown > 0) return Promise.resolve("");
    return run(request.module, request.prompt, request.options);
  }, [retryCountdown, run]);

  useEffect(() => {
    if (retryCountdown <= 0) return;
    const timeout = window.setTimeout(() => setRetryCountdown((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timeout);
  }, [retryCountdown]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { generate, retry, retryCountdown, cancel, tokens, isStreaming, error, reset };
}
