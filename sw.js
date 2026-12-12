/* sw.js - مشغل تطبيق صدفة حلوة (PWA Service Worker) */
const CACHE_NAME = "sodfa-app-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./layout.js",
  "./manifest.json",
  "./sign-in.html",
  "./sign-up.html",
  "./chat.html",
  "./forum.html",
  "./messages.html",
  "./profile.html",
  "./online.html",
  "./members.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = event.request.url || "";
  if (
    url.includes("firebaseio.com") ||
    url.includes("googleapis.com") ||
    url.includes("imgbb.com") ||
    url.includes("gstatic.com")
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
