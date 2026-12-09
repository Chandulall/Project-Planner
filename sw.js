// The "service worker": a small helper script the browser keeps running in the
// background for this app. It saves a copy of the app's files on your phone,
// so the app still opens with no internet (in a field, a shop, a basement...).
// Your projects are NOT stored here. They're in the browser's storage (localStorage).

// Change this name whenever you change the files, so phones fetch the new version.
const CACHE = "project-planner-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest",
               "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

// "install": runs once, the first time. Download and keep every file.
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }));
  self.skipWaiting();   // start working straight away
});

// "activate": throw away copies saved by older versions.
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// "fetch": every time the app asks for a file.
// Online: get the newest file (and update the saved copy). Offline: use the saved copy.
self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request).then(function (response) {
      const copy = response.clone();
      caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      return response;
    }).catch(function () {
      return caches.match(request, { ignoreSearch: true }).then(function (saved) {
        return saved || caches.match("./index.html");
      });
    })
  );
});
