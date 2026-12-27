const CACHE = "gi-shell-2"
const ASSETS = [
  "/portal/offline.html",
  "/portal/icon-192.png",
  "/portal/icon-512.png",
]
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))),
)
self.addEventListener("message", (e) => {
  if (e.data === "activate") self.skipWaiting()
})
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (
          key === "gi-pwa-v1" ||
          (key.startsWith("gi-shell-") && key !== CACHE)
        )
          await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener("fetch", (event) => {
  const r = event.request,
    u = new URL(r.url)
  if (u.origin !== location.origin || r.method !== "GET") return
  if (ASSETS.includes(u.pathname) && !u.search)
    event.respondWith(
      caches.open(CACHE).then(async (c) => (await c.match(r)) || fetch(r)),
    )
  else if (r.mode === "navigate" && /^\/portal(\/|$)/.test(u.pathname))
    event.respondWith(
      fetch(r).catch(
        async () =>
          await (await caches.open(CACHE)).match("/portal/offline.html"),
      ),
    )
})
