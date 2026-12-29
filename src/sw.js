import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

const PAGES_CACHE = 'pages-v2'
const IMAGES_CACHE = 'images-v2'

// Caches created by the previous version of this site, which served pages from cache first.
const LEGACY_CACHES = ['offline-v1', 'images-v1', 'fonts-v1', 'api-v1', 'static-resources-v1', 'contact-v1']

async function removeLegacyCaches() {
  const removed = await Promise.all(LEGACY_CACHES.map((name) => caches.delete(name)))
  return removed.some(Boolean)
}

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      // One-time move for returning visitors: tabs still showing the old site load the new one.
      if (await removeLegacyCaches()) {
        const tabs = await self.clients.matchAll({ type: 'window' })
        // Not awaited: a navigation cannot finish until this activation does.
        tabs.forEach((tab) => tab.navigate(tab.url).catch(() => {}))
      }
    })(),
  )
})

// Pages: always the latest from the network, with the stored copy when offline.
// Registered before precacheAndRoute so "/" does not match the precached index first.
const pages = new NetworkFirst({ cacheName: PAGES_CACHE, networkTimeoutSeconds: 4 })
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

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

registerRoute(
  ({ request, sameOrigin }) => sameOrigin && request.destination === 'image',
  new CacheFirst({
    cacheName: IMAGES_CACHE,
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 30 * 24 * 60 * 60, purgeOnQuotaError: true }),
    ],
  }),
)
