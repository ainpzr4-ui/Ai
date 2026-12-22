# Ainpzr™ AI SaaS Platform

A mobile-first, static-exportable AI creative workspace built with Next.js 15, React, TypeScript, and Tailwind CSS. Generation runs in the browser with Groq SSE streaming, Gemini fallback, or rich demo output. User data stays local.

## Features

- **Code Builder:** language-aware code generation, lightweight syntax coloring, copy/download, explain-code action, and shared local generation history.
- **Video Engine:** scripts, scene-by-scene packages, stock-footage keywords, voiceover, and downloadable SRT subtitles.
- **Image & Design:** art direction presets, aspect ratios, Pollinations image rendering, optional Pexels search, and downloads.
- **Copywriter:** blog, ad, email, SEO, and social modes; language, tone, and length controls.
- **Social drafts:** platform-aware content, browser-local queue, and JSON export. Automatic publishing is not provided; it requires Meta/YouTube app review and an approved integration.
- **Affiliate links:** UTM parameters, local short codes, click tracking, QR links, and local management.
- **Product catalog:** browser-local prompt/template/e-book listings with optional external checkout URL and JSON export.
- **Voice & Music:** browser SpeechSynthesis playback controls, music direction, and podcast outlines.
- Settings modal, connected/demo badge, theme toggle, Ctrl/⌘K command palette, 20-item history, JSON backup/restore, PWA shell, and privacy/terms pages.
- **Aurora design system:** animated CSS mesh, noise overlay, glass surfaces, aurora gradients, and Dark/Light/System themes.
- **Streaming engine:** Groq SSE chunks, AbortController stop, retry/backoff, Gemini fallback, token count, copy/download/regenerate actions.

## Local development

```bash
npm ci
npm run dev
```

Open `http://localhost:3000/Ai/`. To develop at the domain root instead, set `NEXT_PUBLIC_BASE_PATH=` before starting/building.

## API keys and privacy

Open **Keys** in the top navigation and paste optional Groq, Gemini, and Pexels keys. They are stored in browser `localStorage` with lightweight Base64 obfuscation; this is **not encryption**. Avoid saving keys on shared devices. When used, text requests are sent directly from your browser to Groq or Gemini, image searches go to Pexels, and image rendering uses Pollinations. A key is never embedded in the static build or included in backup exports.

Without a text key, every generation module returns a useful local demo result. A configured provider's error is shown instead of silently switching to demo output. Images can be rendered with Pollinations without a key.

## Build and deploy to GitHub Pages

Static export is enabled by default with `/Ai` as the base path and trailing-slash routes for GitHub Pages:

```bash
npm ci
npm run build
```

The complete static site is written to `out/`. Configure GitHub Pages to use GitHub Actions; the included `.github/workflows/deploy.yml` builds and deploys the `main` branch. Change `NEXT_PUBLIC_BASE_PATH` to match a different project-site path, or set it to an empty value for a custom domain hosted at `/`.

The static build does not use `/api` routes. The existing `app/api` handlers are optional server-side adapters for a later Cloudflare/Node deployment; they are not required by the client-first site. For Cloudflare Pages, deploy `out/` as static assets. If you later enable server functions, configure your provider keys as server secrets and select the functions adapter appropriate to that deployment.

For a different deployment path, set `NEXT_PUBLIC_BASE_PATH` before building. The PWA manifest uses paths relative to its own location, and the service worker derives its scope from its deployed path. For a custom domain at `/`, set `NEXT_PUBLIC_BASE_PATH=` (empty).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local Next.js development server |
| `npm run build` | Type-check and create the static export in `out/` |
| `npm run lint` | Strict TypeScript check |
| `npm run preview` | Preview the exported site with `serve` |
| `npm run deploy` | Upload `out/` to Cloudflare Pages using Wrangler |
