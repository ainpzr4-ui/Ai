export default function PrivacyPage() {
  return (
    <article className="prose prose-invert mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Ainpzr™</p>
      <h1 className="mt-3 text-3xl font-semibold text-white">Privacy</h1>
      <p className="mt-4 text-sm leading-7 text-slate-400">Ainpzr runs as a static client-side application. Your prompts, generated history, drafts, products, links, theme preference, and API keys are stored in your browser unless you choose to send content to an AI or media provider.</p>
      <h2 className="mt-8 text-lg font-semibold text-white">Third-party services</h2>
      <p className="mt-2 text-sm leading-7 text-slate-400">When you provide a Groq or Gemini key, generation requests are sent directly from your browser to that provider. Image generation can contact Pollinations; Pexels search is used only when you provide a Pexels key. Their policies and availability apply. Ainpzr does not operate a backend to receive your keys.</p>
      <h2 className="mt-8 text-lg font-semibold text-white">Your control</h2>
      <p className="mt-2 text-sm leading-7 text-slate-400">Clear keys in Settings and clear local site data through your browser. Backup exports omit API keys. Keys are obfuscated in local storage, not encrypted; do not save sensitive credentials on a shared device.</p>
    </article>
  );
}
