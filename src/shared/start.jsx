import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { isIdleStill, savesData, whenIdle } from './env'
import { watchForUpdate } from './update'

/** Counts a visit once somebody really uses the page. The site never shows these numbers. */
function countVisit() {
  const send = () => {
    window.removeEventListener('pointerdown', send)
    window.removeEventListener('scroll', send)
    fetch('/api/visitors', { method: 'POST', keepalive: true }).catch(() => {}) // best effort
  }
  window.addEventListener('pointerdown', send, { once: true })
  window.addEventListener('scroll', send, { once: true, passive: true })
}

async function afterLoad(parts) {
  if ('serviceWorker' in navigator) {
    const isReturning = Boolean(navigator.serviceWorker.controller)
    navigator.serviceWorker.register('/sw.js').catch(() => {}) // the site works without it
    // Both layouts share one worker, so the page tells it which files this device uses
    const registration = await navigator.serviceWorker.ready
    watchForUpdate(registration, isReturning)
    if (!savesData()) await Promise.allSettled(parts.map((part) => part.load()))
    const own = performance.getEntriesByType('resource').map((entry) => entry.name)
    registration.active.postMessage({ keep: own.filter((url) => url.startsWith(`${location.origin}/assets/`)) })
  }
  if (import.meta.env.VITE_VERCEL) import('@vercel/analytics').then(({ inject }) => inject(), () => {})
}

export function start(App, rootId, parts) {
  const root = document.getElementById(rootId)
  document.documentElement.classList.toggle('lite', isIdleStill())
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  )
  if (root.firstElementChild) hydrateRoot(root, app)
  else createRoot(root).render(app)

  if (import.meta.env.DEV) return
  countVisit()
  const run = () => whenIdle(() => afterLoad(parts))
  if (document.readyState === 'complete') run()
  else window.addEventListener('load', run, { once: true })
}
