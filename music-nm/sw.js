/* MUSIC NM service worker: cache app shell only; API calls still require internet. */
const CACHE_PREFIX = "music-nm-shell-";
const CACHE_NAME = `${CACHE_PREFIX}v11`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./anti-inspect.js",
  "./brand-migration.js",
  "./upload-proxy-config.js",
  "./language-match.js",
  "./title-to-song.js",
  "./production-proof.js",
  "./title-to-song.css",
  "./production-proof.css",
  "./neon-theme.css",
  "./assets/cover-audio-settings-v8.css",
  "./assets/index-CoverAudioFidelityV12.css",
  "./assets/index-CoverAudioFidelityV11.js",
  "./music-nm-256.png",
  "./music-nm.webp",
  "./pwa-icon-192.png",
  "./pwa-icon-512.png",
  "./pwa-icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  const isNavigation = request.mode === "navigate";
  const isStaticAsset = /\.(?:js|css|png|webp|webmanifest)$/i.test(url.pathname);
  if (!isNavigation && !isStaticAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (isNavigation) {
        const appIndex = new URL("./index.html", scope).href;
        const fallback = await cache.match(appIndex);
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
