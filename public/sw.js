// Lets the installed app open without internet. API answers are never saved.
const CACHE = "3atareeqak-2";
const PAGES = ["/", "/home", "/matches", "/trips", "/me", "/assistant", "/setup", "/verify", "/schedule"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(PAGES.map((p) => c.add(p)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => keep(url.origin + url.pathname, r)).catch(async () => (await caches.match(url.origin + url.pathname)) ?? (await caches.match("/home")) ?? Response.error()));
  } else if (/^\/(_next\/static|brand|map|ocr)\//.test(url.pathname) || url.pathname === "/map-style.json") {
    e.respondWith(caches.match(e.request).then((hit) => hit ?? fetch(e.request).then((r) => keep(e.request, r))));
  }
});
