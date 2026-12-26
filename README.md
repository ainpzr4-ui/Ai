<div align="center">

# Ainpzr™

### One browser-first studio for your next creative idea.

Create code, video packages, image briefs, copy, social drafts, affiliate links, product listings, and voice content — with local-first workspace storage and bring-your-own AI keys.

[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-installable-7C3AED)](public/manifest.json)
[![Static Export](https://img.shields.io/badge/Next.js-static_export-EC4899)](next.config.mjs)

</div>

## What’s inside

| Studio | Features |
| --- | --- |
| **AI Code Builder** | Generate TypeScript, JavaScript, Python, HTML/CSS, React, Next.js, SQL, and Bash; preview HTML, explain or refine code, create tests, save snippets, share prompts, and copy or download results. |
| **AI Video Engine** | Build a production package with hooks, scene table, voiceover, Pexels search terms, thumbnail direction, titles, and SRT/VTT subtitles; hand off visual and social assets. |
| **AI Image & Design** | Tune style, aspect ratio, lighting, palette, negative prompt, seed, and strength; create four image variations, search Pexels references, save favorites, or hand an image to Social. |
| **AI Copywriter** | Draft blog posts, advertisements, emails, SEO articles, and social captions with language, tone, audience, and length controls. |
| **Social Media Studio** | Create platform-aware captions, hashtags, reel scripts, video descriptions, and post drafts; manage and export a local queue. No posts are published automatically. |
| **Affiliate Link Manager** | Create HTTP(S) destination links, add campaign UTM tags, copy local short links, generate QR links, and track clicks opened from this browser. |
| **Digital Product Store** | Brainstorm product ideas and organize prompt bundles, templates, e-books, and other digital listings with optional external checkout links. |
| **Voice & Music Studio** | Create voice scripts, podcast outlines, hooks, and music direction; use the browser’s SpeechSynthesis voices and playback controls. |

Also included: Dark/Light/System themes, responsive desktop and mobile navigation, a command palette, keyboard shortcuts, generation history, browser-local favorites and snippets, JSON backup/restore, offline shell caching, onboarding, and privacy/terms pages.

## Screenshots

Add current screenshots to `docs/screenshots/` and replace these placeholders:

| Workspace | Mobile |
| --- | --- |
| `docs/screenshots/workspace.png` | `docs/screenshots/mobile.png` |

## Architecture

```text
app/
  modules/                 Eight creative module routes and route metadata
  settings/                Provider keys, theme, backup, and onboarding controls
  privacy/ terms/          Static legal information
  layout.tsx               Global shell, metadata, offline and PWA clients
components/                Navigation, workbenches, previews, dialogs, and UI
hooks/                     Streaming, theme, speech, and keyboard behavior
lib/                       Providers, prompts, local storage, analytics, utilities
public/                    Icons, manifest, service worker, sitemap, robots, OG
```

The app is a Next.js App Router application with static export (`output: "export"`), `trailingSlash: true`, and `/Ai` as the default base path. Generation runs client-side; there is no required application server or account database. Browser data is isolated to the current browser profile and is not synchronized between devices.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/ainpzr4-ui/Ai.git
cd Ai
npm ci
npm run dev
```

Open [http://localhost:3000/Ai/](http://localhost:3000/Ai/). The normal project configuration uses `/Ai`; when serving at the domain root, build with `NEXT_PUBLIC_BASE_PATH=`. The same base path must be used consistently for Next.js, the manifest, sitemap, and service-worker deployment.

## Browser-local provider keys and privacy

Open **Settings** to add optional Groq, Gemini, and Pexels keys. Text generation uses Groq streaming or Gemini, image rendering uses Pollinations, and Pexels references are requested only when configured. Without a text provider key, modules use local demo output where appropriate.

Keys are stored in browser `localStorage` with lightweight XOR/Base64 obfuscation. **This is not encryption.** Anyone with access to the browser profile or developer tools can recover them. Do not save sensitive keys on shared devices. When used, requests go directly from the browser to the selected third-party provider; keys are not included in backup exports or committed to the static build.

## Checks and static build

```bash
npm run lint       # strict TypeScript check
npm run build      # creates the static site in out/
```

`out/` is the deployable static export. There are no API routes required by this browser-first build.

## GitHub Pages deployment

The included Actions workflow builds the `main` branch with `NEXT_PUBLIC_BASE_PATH=/Ai` and publishes `out/` to GitHub Pages. Enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository. For a project site, keep the `/Ai` base path; for a root-domain custom site, set the build environment variable to an empty string.

## Cloudflare path

For static hosting, deploy the contents of `out/` as Pages static assets and configure the same base path as the build. A future server-backed deployment could add server functions for protected provider keys, authenticated accounts, durable storage, video rendering, and approved social integrations. Those capabilities are not part of this static client app.

## Analytics (opt-in)

Analytics are disabled unless `NEXT_PUBLIC_ANALYTICS_URL` is set at build time. Set it to a first-party Plausible-compatible script URL to enable lazy script injection and event tracking. The client also calls the Umami `track` interface when an Umami-compatible script is configured; provide any vendor-required site identifier through that script URL/configuration. No analytics script is requested by default.

Tracked event names include module opens, generation starts/completions, key saves, and backup exports/imports. Avoid putting prompts, API keys, or other sensitive values in analytics event properties.

## Roadmap

1. **Phase 1 — Foundation:** static app shell, responsive navigation, themes, route structure, privacy and terms.
2. **Phase 2 — Creative studios:** eight modules, generation providers, streaming, previews, and local history.
3. **Phase 3 — Workspace polish:** local data management, backups, accessibility, onboarding, shortcuts, and offline support.
4. **Phase 4 — Future integrations:** optional server-backed accounts, durable sync, video rendering, and approved publishing/payment integrations.

## Limits and disclaimer

Generated content can be inaccurate; review it before use. Demo output is illustrative, not a provider response. Social auto-posting requires approved platform APIs and a backend. Payment processing and checkout require a payment provider. Actual video rendering requires backend compute (for example, FFmpeg). This static app provides planning, drafts, local catalogs, and external links, not those services.

## License and contact

**License:** not yet specified. Add a `LICENSE` file before redistributing this project under an open-source license.

**Contact:** replace this placeholder with a project support email or issue tracker URL.
