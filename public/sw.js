// Offline support: pages and app files load from cache when there's no connection.
// Data, sign-in and Netlify endpoints always go to the network and are never cached.
const CACHE = "rey-events-v17";
const STATIC = ["/app.js", "/theme.js", "/pw-toggle.js", "/vendor/xlsx.full.min.js", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(STATIC.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.pathname.startsWith("/api/") || url.pathname.startsWith("/.netlify/")) return;
  if (req.mode === "navigate") {
    // When online, let the browser load the page itself: iPhone Home Screen apps show "not connected to the
    // internet" if a service worker hands back a navigation response they dislike (e.g. a redirected one).
    // Only when the device is offline (or the network fails) do we step in with the saved copy.
    if (self.navigator && self.navigator.onLine === true && url.pathname === "/") {
      e.waitUntil(fetch("/", { cache: "no-store" }).then((res) => {
        if (res.ok && !res.redirected) return caches.open(CACHE).then((c) => c.put("/", res));
      }).catch(() => {}));
      return;
    }
    if (self.navigator && self.navigator.onLine === true) return;
    e.respondWith(fetch(req).then((res) => (res.redirected ? Response.redirect(res.url, 302) : res))
      .catch(() => caches.match("/").then((r) => r || new Response("You’re offline. Open the app again when you’re connected.", { headers: { "content-type": "text/plain; charset=utf-8" } }))));
    return;
  }
  if (url.origin === location.origin || url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    // App files and fonts: serve from cache straight away, refresh in the background.
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => {
      const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
