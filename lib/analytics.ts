export type AnalyticsEvent = "generation_started" | "generation_complete" | "generation_cancelled";

export function track(event: AnalyticsEvent, detail?: Record<string, string>): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ainpzr:analytics", { detail: { event, detail } }));
}
