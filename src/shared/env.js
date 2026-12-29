const canMatch = typeof window !== 'undefined' && Boolean(window.matchMedia)
const reducedMotion = canMatch ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

/** The visitor asked for no motion: everything goes straight to its final place. */
export const isCalm = () => Boolean(reducedMotion?.matches)

/** The visitor asked to save data: nothing is fetched ahead of time. */
export const savesData = () => typeof navigator !== 'undefined' && Boolean(navigator.connection?.saveData)

/** Movement that nobody asked for (drifting, peeking, blinking) stops in both cases. */
export const isIdleStill = () => isCalm() || savesData()

export const EASE = 'cubic-bezier(.2,.8,.2,1)'

/** Plays a short entrance on elements that are already in their final place. */
export function animateIn(elements, frames, options) {
  if (isCalm()) return
  Array.from(elements).forEach((element, i) => {
    element?.animate?.(frames, { duration: 280, easing: EASE, delay: i * 28, fill: 'backwards', ...options })
  })
}

export const SETTLED = { transform: 'none', opacity: 1 }

/** A tiny tap on phones that support it. Browsers ignore it before the first touch. */
export function buzz() {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(7)
}

export function whenIdle(run) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 })
  else setTimeout(run, 1200)
}
