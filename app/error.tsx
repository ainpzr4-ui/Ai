"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert" className="glass mx-auto max-w-xl rounded-2xl p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-300">Unexpected error</p>
      <h1 className="mt-3 text-2xl font-semibold text-text">Something went off the rails</h1>
      <p className="mt-3 text-sm leading-6 text-muted">Your local workspace is still on this device.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">Try again</button>
    </section>
  );
}
