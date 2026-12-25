const CACHE_PREFIX = "flussdiagramm-spiel-sub-";
const CACHE_NAME = `${CACHE_PREFIX}v24`;
const CONTENT_VERSION = "2026-12-14-lernen";
const TONI_VERSION = "2026-12-24-bericht";
const DESIGN_VERSION = "2026-12-13-glasdetails";
const REQUIRED_APP_SHELL = [
  "./",
  "./index.html",
  `./glass-assets/original-glass.css?v=${DESIGN_VERSION}`,
  `./glass-assets/original-glass.js?v=${DESIGN_VERSION}`,
  "./liquid-glass.css",
  `./unterrichtsmaterial.js?v=${CONTENT_VERSION}`,
  `./toni-lernen.js?v=${TONI_VERSION}`,
  `./toni-wissen.js?v=${TONI_VERSION}`,
  `./tarif-toni.css?v=${TONI_VERSION}`,
  `./tarif-toni-robot.js?v=${TONI_VERSION}`,
  `./tarif-toni.js?v=${TONI_VERSION}`,
  "./manifest.webmanifest",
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
          .filter((key) => key === "flussdiagramm-spiel-v19" || (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME))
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

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok && isStaticAsset) {
          const copy = response.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(event.request, copy))
            .catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(event.request) || await cache.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
        if (event.request.mode === "navigate") return await cache.match("./index.html") || Response.error();
        return Response.error();
      })
  );
});
