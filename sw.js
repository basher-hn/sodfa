/* sw.js - مشغل تطبيق صدفة حلوة (PWA Service Worker) */
const CACHE_NAME = "sodfa-app-v11";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./layout.js",
  "./manifest.json",
  "./vip.html",
  "./sign-in.html",
  "./sign-up.html",
  "./chat.html",
  "./forum.html",
  "./topic.html",
  "./edit-topic.html",
  "./messages.html",
  "./profile.html",
  "./edit-profile.html",
  "./online.html",
  "./members.html",
  "./notifications.html",
  "./photos.html",
  "./upload-photo.html",
  "./user-friends.html",
  "./user-photos.html",
  "./404.html",
  "./logo.png",
  "./logo-192.png",
  "./male.jpg",
  "./female.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = event.request.url || "";
  if (
    url.includes("firebaseio.com") ||
    url.includes("googleapis.com") ||
    url.includes("supabase.co") ||
    url.includes("imgbb.com") ||
    url.includes("gstatic.com")
  ) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
