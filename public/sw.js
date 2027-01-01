const CACHE = "fromfromage-shell-v7";
const SHELL = [
  "/",
  "/index.html",
  "/css/app.css",
  "/js/app.js",
  "/js/village.js",
  "/js/cheese.js",
  "/js/assets.js",
  "/js/regions.js",
  "/manifest.webmanifest",
  "/assets/france-map.svg",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  "/vendor/three.module.js",
  "/vendor/addons/loaders/GLTFLoader.js",
  "/vendor/addons/utils/BufferGeometryUtils.js",
  "/models/village.glb",
  "/models/villages/berry.glb",
  "/models/board.glb",
  "/models/cheeses/parcel.glb",
  "/models/cheeses/truncated-pyramid.glb",
  "/models/cheeses/tall-pyramid.glb",
  "/models/cheeses/small-cylinder.glb",
  "/data/cheeses.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => cached);
      return cached || fetched;
    }),
  );
});
