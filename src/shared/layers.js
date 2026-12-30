import { useEffect, useRef } from 'react'

/**
 * Dialogs and pages that open on top. Each adds a step to the browser history,
 * so the back button (and the back gesture on Android) closes it instead of leaving the site.
 */
const closers = []
let isGoingBack = false

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    isGoingBack = false
    closers.pop()?.()
  })
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.isComposing) closeLayer()
  })
}

export function openLayer(onClose) {
  closers.push(onClose)
  history.pushState({ layer: closers.length }, '')
}

/** True while the layer that `onClose` closes is on top and stays there. */
export const isOnTop = (onClose) => !isGoingBack && closers.at(-1) === onClose

/** Puts a new layer in the place of the one on top, which `from` closes. One step back then closes the new one. */
export function swapLayer(from, to) {
  from()
  closers[closers.length - 1] = to
}

/** Closes the top layer. The popstate listener then runs its onClose. */
export function closeLayer() {
  if (!closers.length || isGoingBack) return // a second tap must not leave the site
  isGoingBack = true
  history.back()
}

/** Sends focus back to the button that opened a layer, once the page underneath can be used again. */
export function useFocusReturn(isOpen) {
  const openerRef = useRef(null)
  useEffect(() => {
    if (!isOpen) return
    // Read when it closes, because whoever takes the focus next empties it
    const giveBack = () => openerRef.current?.focus({ preventScroll: true })
    return giveBack
  }, [isOpen])
  return openerRef
}
