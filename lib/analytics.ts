export type AnalyticsEvent =
  | "module_open"
  | "generation_started"
  | "generation_complete"
  | "generation_cancelled"
  | "key_saved"
  | "backup_export"
  | "backup_import";

type AnalyticsWindow = Window & {
  plausible?: (name: string, options?: { props?: Record<string, string | number | boolean> }) => void;
  umami?: { track: (name: string, props?: Record<string, string | number | boolean>) => void };
};

let scriptRequested = false;
const analyticsUrl = process.env.NEXT_PUBLIC_ANALYTICS_URL;
const pendingEvents: Array<{ name: AnalyticsEvent; props?: Record<string, string | number | boolean> }> = [];

function flushEvents(): void {
  const analyticsWindow = window as AnalyticsWindow;
  while (pendingEvents.length > 0) {
    const event = pendingEvents[0];
    if (analyticsWindow.umami) analyticsWindow.umami.track(event.name, event.props);
    else if (analyticsWindow.plausible) analyticsWindow.plausible(event.name, { props: event.props });
    else return;
    pendingEvents.shift();
  }
}

function loadAnalytics(): void {
  if (scriptRequested || !analyticsUrl || typeof document === "undefined") return;
  scriptRequested = true;
  const inject = () => {
    if (document.querySelector("script[data-ainpzr-analytics]")) return;
    const script = document.createElement("script");
    script.src = analyticsUrl;
    script.async = true;
    script.defer = true;
    script.dataset.ainpzrAnalytics = "true";
    script.dataset.domain = window.location.hostname;
    const websiteId = new URL(analyticsUrl, window.location.href).searchParams.get("website-id");
    if (websiteId) script.dataset.websiteId = websiteId;
    script.addEventListener("load", flushEvents, { once: true });
    script.addEventListener("error", () => { scriptRequested = false; }, { once: true });
    document.head.appendChild(script);
  };
  window.setTimeout(inject, 1000);
}

export function trackEvent(name: AnalyticsEvent, props?: Record<string, string | number | boolean>): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ainpzr:analytics", { detail: { name, props } }));
  if (!analyticsUrl) return;
  pendingEvents.push({ name, props });
  loadAnalytics();
  flushEvents();
}

export const track = trackEvent;
