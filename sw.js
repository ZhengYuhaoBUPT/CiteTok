// Bump the release when a file in SHELL changes. An older open reader keeps its
// matching bundle until its windows close and the new worker can take over.
const RELEASE = "close-reading-4";
const ROOT = new URL(self.registration.scope);
const PREFIX = "citetok-shell:" + encodeURIComponent(ROOT.pathname) + ":";
const CACHE = PREFIX + RELEASE;
const SHELL = [
  "index.html", "manifest.webmanifest",
  "src/app.js", "src/feed.js", "src/artwork.js", "src/deepseek.js", "src/offline.js",
  "assets/styles/reader.css", "assets/styles/feed.css", "assets/styles/composer.css",
  "assets/icons/icon.svg", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-180.png",
  "content/index.js", "content/papers/infra.js", "content/papers/kimi.js",
  "content/papers/avalon.js", "content/papers/mcpp.js",
].map((file) => new URL(file, ROOT).href);
const INDEX = SHELL[0];
const ASSETS = new Set(SHELL);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll commits the batch only when every file has been fetched successfully.
    await cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" })));
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("authorization")) return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin) return;

  const landingPage = request.mode === "navigate" &&
    (url.pathname === ROOT.pathname || url.pathname === new URL(INDEX).pathname);
  const key = landingPage ? INDEX : url.href;
  if (!ASSETS.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(key)) || fetch(request);
  })());
});
