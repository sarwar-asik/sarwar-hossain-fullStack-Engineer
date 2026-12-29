import { showUpdatePrompt } from './UpdatePrompt'

const MIN_GAP_MS = 60 * 1000
const HOUR_MS = 60 * 60 * 1000
const GIVE_UP_MS = 20 * 1000

const orGiveUp = (promise) => Promise.race([promise, new Promise((resolve) => setTimeout(resolve, GIVE_UP_MS))])

/** Resolves once a worker that is still being installed runs, or has failed. */
const settled = (worker) =>
  new Promise((resolve) => {
    const look = () => /activated|redundant/.test(worker.state) && resolve()
    worker.addEventListener('statechange', look)
    look()
  })

const versionOf = (worker) =>
  new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel()
    port1.onmessage = (event) => resolve(event.data)
    worker.postMessage({ ask: 'version' }, [port2])
  })

/**
 * An installed app that comes back from the background does not load the page again, and a slow network gets
 * the stored page. Both would keep showing the old site, so the page looks for a newer one and offers it.
 */
export function watchForUpdate(registration, isReturning) {
  let checkedAt = 0
  let offered = document.querySelector('meta[name="version"]')?.content

  async function check() {
    if (document.visibilityState !== 'visible' || Date.now() - checkedAt < MIN_GAP_MS) return
    checkedAt = Date.now()
    try {
      await registration.update()
    } catch {
      return // offline: the next look will tell
    }
    const incoming = registration.installing ?? registration.waiting
    if (incoming) await orGiveUp(settled(incoming))
    // Only now is the running worker surely the newest one
    const newest = await orGiveUp(versionOf(registration.active))
    if (!newest || newest === offered) return
    offered = newest
    showUpdatePrompt()
  }

  document.addEventListener('visibilitychange', check)
  setInterval(check, HOUR_MS)
  if (isReturning) check() // a first visit has just fetched everything
}
