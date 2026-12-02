// Activate a new edition only after every file needed for offline reading is ready.
const RELEASE = "pillm-1";
const ROOT = new URL(self.registration.scope);
const PREFIX = "citetok-shell:" + encodeURIComponent(ROOT.pathname) + ":";
const CACHE = PREFIX + RELEASE;
const SHELL = [
  "index.html", "manifest.webmanifest", "open.html", "src/open.js", "src/edition.js",
  "src/app.js", "src/feed.js", "src/paging.js", "src/artwork.js", "src/deepseek.js", "src/offline.js",
  "src/discovery.js", "src/guide-cache.js", "src/reading-settings.js", "src/paper-chat.js", "src/paper-chat-service.js",
  "src/long-read.js", "src/long-read-stream.js", "assets/styles/long-read.css",
  "assets/styles/reader.css", "assets/styles/feed.css", "assets/styles/composer.css", "assets/styles/paper-chat.css",
  "assets/icons/icon.svg", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-180.png",
  "content/index.js", "content/papers/pillm.js", "content/papers/infra.js", "content/papers/kimi.js",
  "content/papers/avalon.js", "content/papers/mcpp.js",
  "content/papers/search-r1.js", "content/papers/lats.js", "content/papers/react.js",
  "content/papers/reflexion.js", "content/papers/spec-decoding.js", "content/papers/adaptive-spec.js",
].map((file) => new URL(file, ROOT).href);
const INDEX = SHELL[0];
const OPEN = new URL("open.html", ROOT);
const ASSETS = new Set(SHELL);
const BUNDLE_TYPES = new Set(["script", "style", "image", "manifest"]);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll commits the batch only when every file has been fetched successfully.
    await cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    // A navigation may already have received older HTML. Its module requests
    // can arrive after claim. Keep the previous active and any intervening waiting edition.
    const prior = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE);
    for (const name of prior.slice(0, -2)) await caches.delete(name);
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("authorization")) return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin) return;

  const landingPage = request.mode === "navigate" &&
    (url.pathname === ROOT.pathname || url.pathname === new URL(INDEX).pathname);
  const opener = request.mode === "navigate" && url.pathname === OPEN.pathname;
  const key = landingPage ? INDEX : opener ? OPEN.href : url.href;
  if (!ASSETS.has(key)) {
    if (url.pathname.startsWith(ROOT.pathname) && BUNDLE_TYPES.has(request.destination)) {
      event.respondWith((async () => {
        for (const name of (await caches.keys()).reverse()) {
          if (!name.startsWith(PREFIX) || name === CACHE) continue;
          const hit = await caches.match(request, { cacheName: name });
          if (hit) return hit;
        }
        return fetch(request);
      })());
    }
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(key)) || fetch(request);
  })());
});
