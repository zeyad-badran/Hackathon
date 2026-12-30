// Lets the installed app open without internet. API answers are never saved.
const CACHE = "3atareeqak-10";
const PAGES = ["/", "/home", "/matches", "/trips", "/me", "/chat", "/assistant", "/setup", "/verify", "/schedule", "/impact", "/demo", "/cost", "/taxi", "/brand/logo-mark.svg", "/brand/logo-mark-dark.svg", "/brand/logo-full-dark.png", "/brand/hero-map.webp", "/brand/hero-map-phone.webp", "/pitch.html", "/map-style.json", "/map/maplibre-gl-worker.mjs", "/map/maplibre-gl-shared.mjs"];
const AIN = ["hello", "assistant", "thinking", "face", "card", "reading", "schedule", "loading", "waiting", "match", "empty", "guide", "driver", "rider", "girl", "boy", "code", "done", "sorry", "nashmi", "pay", "taxi"].map((p) => `/ain/${p}.svg`);
// The 40 demo students, so any trip or chat opens without internet.
const TRIPS = Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, "0")).flatMap((n) => [`/trip/demo-${n}`, `/chat/demo-${n}`]);

/** Saves the pages and every built file. The list comes from scripts/list-files.mjs. */
async function saveAll() {
  const c = await caches.open(CACHE);
  const files = await fetch("/offline-files.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
  // A few at a time: asking for everything at once can get stuck. One slow file must not stop the rest.
  const all = [...PAGES, ...AIN, ...files, ...TRIPS];
  const one = async (p) => { try { const r = await fetch(p, { signal: AbortSignal.timeout(15000) }); if (r.ok) await c.put(p, r); } catch { /* Saved later, when it is used. */ } };
  await Promise.all(Array.from({ length: 5 }, async () => { while (all.length) await one(all.shift()); }));
}
self.addEventListener("install", (e) => { e.waitUntil(saveAll().then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => keep(url.origin + url.pathname, r)).catch(async () => (await caches.match(url.origin + url.pathname)) ?? (await caches.match("/home")) ?? Response.error()));
  } else if (/^\/(_next\/static|brand|ain|map|ocr)\//.test(url.pathname) || url.pathname === "/map-style.json") {
    e.respondWith(caches.match(e.request).then((hit) => hit ?? fetch(e.request).then((r) => keep(e.request, r))));
  }
});
