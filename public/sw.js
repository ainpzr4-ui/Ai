const CACHE_NAME = "ainpzr-shell-v3";
const ROOT = new URL("./", self.location.href).pathname;
const ROUTES = [
  "", "settings/", "privacy/", "terms/",
  "modules/code/", "modules/video/", "modules/image/", "modules/copy/",
  "modules/social/", "modules/affiliate/", "modules/store/", "modules/voice/",
];
const SHELL = [
  ...ROUTES.map((route) => `${ROOT}${route}`),
  `${ROOT}offline.html`,
  `${ROOT}manifest.json`,
  `${ROOT}icons/icon.svg`,
  `${ROOT}icons/apple-touch-icon.svg`,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("ainpzr-shell-") && name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(ROOT)) return;

  const refresh = caches.open(CACHE_NAME).then((cache) => fetch(request).then((response) => {
      if (response.ok && response.type === "basic") void cache.put(request, response.clone());
      return response;
  }));
  event.waitUntil(refresh.catch(() => undefined));
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }
    try {
      return await refresh;
    } catch (error) {
      if (request.mode === "navigate") {
        return (await cache.match(`${ROOT}offline.html`)) || (await cache.match(`${ROOT}`)) || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
      }
      throw error;
    }
  })());
});
