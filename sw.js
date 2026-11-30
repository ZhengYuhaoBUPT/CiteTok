// Bump the release when a file in SHELL changes. An older open reader keeps its
// matching bundle until its windows close and the new worker can take over.
const RELEASE = "text-feed-3";
const ROOT = new URL(self.registration.scope);
const PREFIX = "citetok-shell:" + encodeURIComponent(ROOT.pathname) + ":";
const CACHE = PREFIX + RELEASE;
const SHELL = [
  "index.html", "app.js", "reader.css", "articles.js", "artwork.js",
  "deepseek.js", "offline.js", "feed.js", "feed.css", "manifest.webmanifest", "icon.svg",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-180.png",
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
