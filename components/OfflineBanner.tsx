"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { notify } from "@/components/Toast";

export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const updateOffline = () => setOffline(!navigator.onLine);
    const wentOnline = () => {
      setOffline(false);
      notify("Back online.");
    };
    window.addEventListener("offline", updateOffline);
    window.addEventListener("online", wentOnline);
    updateOffline();
    return () => {
      window.removeEventListener("offline", updateOffline);
      window.removeEventListener("online", wentOnline);
    };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" aria-live="polite" className="relative z-20 flex items-center justify-center gap-2 border-b border-amber-400/20 bg-amber-400/10 px-4 py-2 text-center text-xs text-amber-100">
      <WifiOff size={14} /> You’re offline. Saved workspace content is still available.
      <Wifi size={14} className="sr-only" />
    </div>
  );
}
