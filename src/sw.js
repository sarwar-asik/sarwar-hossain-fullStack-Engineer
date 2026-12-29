import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'

const PAGES = 'pages-v3'
const PARTS = 'parts-v1'
const PICTURES = 'pictures-v1'

// Everything earlier versions of this site stored. The v1 site served pages from the cache first.
const FIRST_SITE = ['offline-v1', 'images-v1', 'fonts-v1', 'api-v1', 'static-resources-v1', 'contact-v1']
const OLD_CACHES = [...FIRST_SITE, 'pages-v2', 'images-v2']

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      const stored = await caches.keys()
      await Promise.all(OLD_CACHES.map((name) => caches.delete(name)))
      // One-time move for returning visitors: tabs still showing the first site load the new one
      if (stored.some((name) => FIRST_SITE.includes(name))) {
        const tabs = await self.clients.matchAll({ type: 'window' })
        // Not awaited: a navigation cannot finish until this activation does
        tabs.forEach((tab) => tab.navigate(tab.url).catch(() => {}))
      }
    })(),
  )
})

// Pages: always the latest from the network, with the stored copy when offline.
// Registered before precacheAndRoute so "/" does not match the precached index first.
const pages = new NetworkFirst({ cacheName: PAGES, networkTimeoutSeconds: 4 })
registerRoute(
  new NavigationRoute(
    async (options) => {
      try {
        return await pages.handle(options)
      } catch {
        return (await matchPrecache('/index.html')) ?? Response.error()
      }
    },
    { denylist: [/^\/api\//] },
  ),
)

// The shell both layouts need: page, shared code, font, portrait
precacheAndRoute(__PRECACHE__)
cleanupOutdatedCaches()

// The code of the layout this device uses. The names change with the content, so a stored copy is never stale.
const parts = new CacheFirst({ cacheName: PARTS, plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 60 * 24 * 60 * 60 })] })
registerRoute(({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith('/assets/'), parts)

self.addEventListener('message', (event) => {
  const { keep } = event.data ?? {}
  if (!Array.isArray(keep)) return
  event.waitUntil(
    Promise.all(
      keep.map(async (url) => {
        const { origin, pathname } = new URL(url)
        if (origin !== self.location.origin || !pathname.startsWith('/assets/') || (await matchPrecache(pathname))) return
        await parts.handle({ event, request: new Request(url) }).catch(() => {})
      }),
    ),
  )
})

const pictures = new CacheFirst({
  cacheName: PICTURES,
  plugins: [new ExpirationPlugin({ maxEntries: 90, maxAgeSeconds: 60 * 24 * 60 * 60, purgeOnQuotaError: true })],
})

/** Offline, another size of the same picture is better than none. */
async function anySizeOf(url) {
  const name = url.pathname.replace(/-\d+\.[^/]+$/, '-')
  for (const cacheName of await caches.keys()) {
    const cache = await caches.open(cacheName)
    const match = (await cache.keys()).findLast((stored) => new URL(stored.url).pathname.startsWith(name))
    if (match) return cache.match(match)
  }
  return Response.error()
}

registerRoute(
  ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith('/img/'),
  async (options) => {
    try {
      return await pictures.handle(options)
    } catch {
      return anySizeOf(options.url)
    }
  },
)
