/* Turfigo service worker: offline app shell + safe runtime caching. */
const VERSION = 'turfigo-v2'
const SHELL_CACHE = `${VERSION}-shell`
const ASSET_CACHE = `${VERSION}-assets`
const FONT_CACHE = `${VERSION}-fonts`

const SHELL_URLS = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .catch(() => undefined)
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))
      await self.clients.claim()
    })()
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

async function networkFirstNavigation(request) {
  try {
    const fresh = await fetch(request)
    const cache = await caches.open(SHELL_CACHE)
    cache.put('/', fresh.clone())
    return fresh
  } catch {
    const cached = (await caches.match(request)) || (await caches.match('/'))
    return (
      cached ||
      new Response('<h1>You are offline</h1><p>Reconnect to use Turfigo.</p>', {
        headers: { 'Content-Type': 'text/html' },
        status: 503,
      })
    )
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok) cache.put(request, res.clone())
  return res
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const hit = await cache.match(request)
  const network = fetch(request)
    .then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(request, res.clone())
      return res
    })
    .catch(() => hit)
  return hit || network
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // Fonts: stale-while-revalidate
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request, FONT_CACHE))
    return
  }

  // Never touch cross-origin API traffic (Supabase etc.)
  if (url.origin !== self.location.origin) return

  // Page navigations (SPA): network first, fall back to cached shell
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request))
    return
  }

  // Hashed build assets and icons: cache first
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(cacheFirst(request, ASSET_CACHE))
    return
  }

  // Everything else same-origin: stale while revalidate
  event.respondWith(staleWhileRevalidate(request, SHELL_CACHE))
})
