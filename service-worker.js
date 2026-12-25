const CACHE_PREFIX = "flussdiagramm-spiel-";
const CACHE_NAME = `${CACHE_PREFIX}v54`;
const CONTENT_VERSION = "2026-12-14-lernen";
const TONI_VERSION = "2026-12-24-bericht";
const DESIGN_VERSION = "2026-12-13-glasdetails";
const REQUIRED_APP_SHELL = [
  "./",
  "./index.html",
  "./berufe/deck.js",
  "./berufe/crew.js",
  "./berufe/studio.js",
  "./privacy.html",
  "./simulator.html",
  "./simulator/style.css?v=2",
  "./simulator/app.js?v=2",
  "./simulator/model.js",
  "./simulator/toni.svg",
  "./game.css?v=9",
  "./drag.css?v=3",
  `./glass-assets/original-glass.css?v=${DESIGN_VERSION}`,
  `./glass-assets/original-glass.js?v=${DESIGN_VERSION}`,
  `./liquid-glass.css?v=${DESIGN_VERSION}`,
  `./unterrichtsmaterial.js?v=${CONTENT_VERSION}`,
  `./toni-lernen.js?v=${TONI_VERSION}`,
  `./toni-wissen.js?v=${TONI_VERSION}`,
  `./tarif-toni.css?v=${TONI_VERSION}`,
  `./tarif-toni-robot.js?v=${TONI_VERSION}`,
  `./tarif-toni.js?v=${TONI_VERSION}`,
  "./manifest.webmanifest",
  "./streik-arbeitsrecht.jpg",
  "./app-icon.svg"
];
const OPTIONAL_APP_SHELL = [
  "./Flow-Confirm.mp3",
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
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME && !key.startsWith("flussdiagramm-spiel-sub-"))
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  // The nested standalone edition owns its own cache and navigation fallback.
  if (event.request.url.startsWith(new URL("./Flussdiagramm/", self.location.href).href)) return;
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
