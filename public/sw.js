const CACHE = "ainpzr-shell-v2";
const ROOT = new URL("./", self.location.href).pathname;
const SHELL = [ROOT, `${ROOT}manifest.json`, `${ROOT}icons/icon.svg`];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then((cached) => {
    const network = fetch(request).then((response) => {
    if (response.ok && new URL(request.url).pathname.startsWith(ROOT)) {
      const copy = response.clone();
      void caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
    }).catch((error) => {
    if (request.mode === "navigate") return caches.match(ROOT);
    throw error;
    });
    return cached ? (void network, cached) : network;
  }));
});
