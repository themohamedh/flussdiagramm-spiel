const CACHE_PREFIX = "flussdiagramm-spiel-";
const CACHE_NAME = `${CACHE_PREFIX}v37`;
const CONTENT_VERSION = "2026-12-11-lernen";
const TONI_VERSION = "2026-12-11-toni2";
const DESIGN_VERSION = "2026-12-10-glasdetails";
const REQUIRED_APP_SHELL = [
  "./",
  "./index.html",
  "./game.css?v=2",
  "./drag.css?v=1",
  `./glass-assets/original-glass.css?v=${DESIGN_VERSION}`,
  `./glass-assets/original-glass.js?v=${DESIGN_VERSION}`,
  `./liquid-glass.css?v=${DESIGN_VERSION}`,
  `./unterrichtsmaterial.js?v=${CONTENT_VERSION}`,
  `./tarif-toni.css?v=${TONI_VERSION}`,
  `./toni/memory.js?v=${TONI_VERSION}`,
  `./toni/learning.js?v=${TONI_VERSION}`,
  `./toni/speech.js?v=${TONI_VERSION}`,
  `./toni/conversation.js?v=${TONI_VERSION}`,
  `./toni/character.js?v=${TONI_VERSION}`,
  `./toni/ai.js?v=${TONI_VERSION}`,
  `./tarif-toni.js?v=${TONI_VERSION}`,
  "./manifest.webmanifest",
  "./streik-arbeitsrecht.jpg",
  "./app-icon.svg"
];
const OPTIONAL_APP_SHELL = [
  "./C9BD4168-EDB7-44C9-8257-97976AA34FB8.png"
];
const APP_SHELL = [...REQUIRED_APP_SHELL, ...OPTIONAL_APP_SHELL];
const APP_SHELL_URLS = new Set(APP_SHELL.map((path) => new URL(path, self.location.href).href));

function isAppShellRequest(request) {
  return APP_SHELL_URLS.has(request.url);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(REQUIRED_APP_SHELL);
      await Promise.all(OPTIONAL_APP_SHELL.map((path) => cache.add(path).catch(() => null)));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  const isNavigation = event.request.mode === "navigate";
  const isStaticAsset = isAppShellRequest(event.request);

  if (!isNavigation && !isStaticAsset) return;

  async function cachedResponse() {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request) || await cache.match(event.request, { ignoreSearch: true });
    if (cached) return cached;
    if (isNavigation) return cache.match("./index.html");
  }

  event.respondWith((async () => {
    if (!self.navigator.onLine) {
      const cached = await cachedResponse();
      if (cached) return cached;
    }
    try {
      const response = await fetch(event.request);
      if (response.ok && (isStaticAsset || isNavigation)) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME)
          .then((cache) => cache.put(event.request, copy))
          .catch(() => {}));
      }
      return response;
    } catch {
      return await cachedResponse() || Response.error();
    }
  })());
});
