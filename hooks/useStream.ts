"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GenerateOptions, ModuleId } from "@/lib/prompt";
import { streamContent } from "@/lib/groq";

export function useStream() {
  const [tokens, setTokens] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const controllerRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    setTokens("");
    setError("");
  }, []);

  const generate = useCallback(async (module: ModuleId, prompt: string, options: GenerateOptions) => {
    cancel();
    const controller = new AbortController();
    controllerRef.current = controller;
    setTokens("");
    setError("");
    setIsStreaming(true);
    try {
      let result = "";
      for await (const token of streamContent(module, prompt, options, controller.signal)) {
        if (controller.signal.aborted) break;
        result += token;
        setTokens(result);
      }
      return result;
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Generation failed.");
      return "";
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
      setIsStreaming(false);
    }
  }, [cancel]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { generate, cancel, tokens, isStreaming, error, reset };
}
