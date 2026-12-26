"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai";
    const scope = basePath ? `${basePath.replace(/\/$/, "")}/` : "/";
    if (!window.location.pathname.startsWith(scope)) return;
    void navigator.serviceWorker.register(`${scope}sw.js`, { scope }).catch((error: unknown) => {
      console.error("Service worker registration failed.", error);
    });
  }, []);
  return null;
}
