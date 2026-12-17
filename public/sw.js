const C = "callapp-v1", FILES = ["/", "/manifest.webmanifest", "/icon.svg"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.pathname.startsWith("/socket.io") || u.pathname === "/ice") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
