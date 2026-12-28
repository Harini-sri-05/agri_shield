/* =====================================================================
   AgriShield Service Worker
   - Caches ONLY the static app shell for installability & offline shell.
   - NEVER caches:
       * Backend API calls (/api/*)
       * Login / auth / database traffic (Firebase, IdentityToolkit, Firestore)
       * Price or district JSON data (crops.json, districts.json, markets.json)
       * Live weather API (open-meteo.com)
   - Network-first strategy + skipWaiting + clients.claim ensures updates
     always reach users promptly.
   ===================================================================== */

const CACHE_NAME = "agrishield-shell-v2";

const APP_SHELL = [
  "/",
  "/index.html",
  "/style.css",
  "/script.js",
  "/weather-config.js",
  "/weather.js",
  "/discovery.js",
  "/notifications.js",
  "/assistant.js",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
];

const NEVER_CACHE_PATHS = [
  "/api/",
  "/crops.json",
  "/districts.json",
  "/markets.json"
];

const NEVER_CACHE_HOSTS = [
  "api.open-meteo.com",
  "identitytoolkit.googleapis.com",
  "securetoken.googleapis.com",
  "firestore.googleapis.com",
  "firebaseinstallations.googleapis.com",
  "firebaseio.com",
  "api.sarvam.ai"
];

function shouldBypassCache(request) {
  if (request.method !== "GET") return true;

  let url;
  try {
    url = new URL(request.url);
  } catch (_err) {
    return true;
  }

  // Never cache requests to APIs, auth/login, Firestore, or weather services
  if (NEVER_CACHE_HOSTS.some((host) => url.hostname.includes(host))) {
    return true;
  }

  // Only consider same-origin requests for app-shell caching
  if (url.origin !== self.location.origin) {
    return true;
  }

  // Never cache backend API routes or dynamic price/district JSON files
  if (NEVER_CACHE_PATHS.some((prefix) => url.pathname.startsWith(prefix))) {
    return true;
  }

  // Never cache auth.js or firebase-config.js so login/role changes apply immediately
  if (url.pathname === "/auth.js" || url.pathname === "/firebase-config.js" || url.pathname === "/sw.js") {
    return true;
  }

  return false;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (shouldBypassCache(request)) {
    return; // Straight to network, never stored in Cache Storage
  }

  // Network-first for HTML & app shell so updates reach users right away
  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return networkResponse;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === "navigate") {
            return caches.match("/index.html");
          }
          return Response.error();
        })
      )
  );
});
