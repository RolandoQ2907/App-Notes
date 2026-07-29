/* =========================================================================
   sw.js — Service Worker de Social Notes App
   - install: precachea el shell de la app (HTML, CSS, JS e iconos locales)
   - fetch:   Stale-While-Revalidate para apertura instantánea offline
   - activate: limpia versiones de caché anteriores
   ========================================================================= */

const CACHE_VERSION = "social-notes-v1";

const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.json",

  "/pages/editor.html",
  "/pages/templates.html",
  "/pages/drafts.html",
  "/pages/trash.html",
  "/pages/settings.html",

  "/css/styles.css",
  "/css/themes.css",

  "/js/register-sw.js",
  "/js/theme-manager.js",
  "/js/db.js",
  "/js/fonts.js",
  "/js/templates-config.js",
  "/js/notes-list.js",
  "/js/app.js",
  "/js/editor.js",
  "/js/settings.js",
  "/js/drafts.js",
  "/js/trash.js",
  "/js/templates.js",

  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

/* Stale-While-Revalidate: responde al instante con la copia en caché (si
   existe) mientras en paralelo pide la versión de red y actualiza la caché
   para la próxima visita. Solo aplica a peticiones GET del mismo origen. */
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.match(request).then((cachedResponse) => {
        const networkFetch = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              cache.put(request, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => cachedResponse);

        return cachedResponse || networkFetch;
      })
    )
  );
});
