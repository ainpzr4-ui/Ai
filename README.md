# Ainpzr™ AI SaaS Platform

A mobile-first AI creative workspace built with Next.js 15 App Router, React 19, TypeScript, and Tailwind CSS. All generation APIs run on the Edge runtime. The application remains useful without API keys by returning module-specific demo output.

## Features

- **AI Code Builder:** generate code starters with syntax-colored output and text download.
- **AI Video Engine:** generate a video script, voiceover, stock-footage keywords, and SRT subtitles.
- **AI Image & Design:** generate an art-direction prompt and render an image with Pollinations.
- **AI Copywriter:** create blog, ad, email, SEO, and social copy in English, Hindi, or Hinglish.
- **Social Media Auto-Poster:** draft YouTube, Facebook, or Instagram posts and save a local queue.
- **Affiliate Link Manager:** create UTM-tagged links and track clicks within the current browser.
- **Digital Product Store:** keep a browser-local product catalog with placeholder buy buttons.
- **Voice & Music Studio:** prepare a voice script, music direction, podcast outline, and optional browser SpeechSynthesis playback.

Posts, affiliate links, click counts, and products use browser localStorage. They are not synced across devices. The social queue does not upload content; automatic publishing requires Meta or YouTube app review and platform credentials. Product checkout buttons are placeholders and must be connected to a payment provider before use.

## Requirements

- Node.js 20 or newer
- npm
- Cloudflare account for Pages deployment

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). All API keys are optional; without `GROQ_API_KEY`, `/api/generate` returns helpful demo content. The image preview uses Pollinations and does not require credentials.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GROQ_API_KEY` | No | Groq Chat Completions using `llama-3.3-70b-versatile`. |
| `GEMINI_API_KEY` | No | Reserved for an optional Gemini integration. |
| `PEXELS_API_KEY` | No | Optional Pexels image search; Pollinations remains the no-key image fallback. |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Reserved for optional Supabase REST persistence. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Reserved for optional Supabase REST persistence. |

Set server keys as Cloudflare Pages secrets rather than exposing them in client-side code. Do not commit `.env.local`.

## Cloudflare Pages

The project uses the Next-on-Pages adapter. Configure the Pages build command as:

```bash
npm run pages:build
```

Use `.vercel/output/static` as the build output directory and set the compatibility date to a recent date with the `nodejs_compat` compatibility flag enabled if prompted by the adapter. Add optional API keys in the Pages project environment settings. To preview locally with Wrangler:

```bash
npm run preview
```

To deploy from an authenticated Cloudflare CLI:

```bash
npm run deploy
```

All API route handlers export `runtime = "edge"` and use `fetch`/Web APIs only.
