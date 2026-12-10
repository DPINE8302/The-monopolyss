const CACHE = "city-ledger-v2";
const ENTRY = new URL("./index.html", self.registration.scope).href;
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(ENTRY)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.delete("city-ledger-v1").then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== "navigate" || !url.href.startsWith(self.registration.scope) ||
      !["", "index.html"].includes(url.pathname.slice(new URL(self.registration.scope).pathname.length))) return;
  event.respondWith(fetch(event.request).then(async response => {
    if (response.ok) {
      const copy = response.clone();
      try { await (await caches.open(CACHE)).put(ENTRY, copy); } catch { /* Keep the fresh network response. */ }
    }
    return response;
  }).catch(async () => (await (await caches.open(CACHE)).match(ENTRY)) || Response.error()));
});
