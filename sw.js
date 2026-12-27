const CACHE_NAME = "pomowedge-v5-20261228";
const PRECACHE = [
  "/",
  "/study-timer",
  "/focus-timer",
  "/50-10-pomodoro",
  "/25-minute-timer",
  "/adhd-focus-timer",
  "/deep-work-timer",
  "/pomodoro-with-ambient-sound",
  "/online-countdown-timer",
  "/work-break-timer",
  "/about",
  "/privacy",
  "/assets/styles.css",
  "/src/timer.js",
  "/src/card.js",
  "/src/app.js",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/fonts/rubik-latin-700-normal.woff2",
  "/fonts/manrope-latin-400-normal.woff2",
  "/fonts/manrope-latin-500-normal.woff2",
  "/fonts/manrope-latin-600-normal.woff2",
  "/fonts/manrope-latin-700-normal.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE.map(url => new Request(url, { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/")) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      });
    })
  );
});
