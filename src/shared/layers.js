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
    const opener = openerRef.current
    return () => opener?.focus({ preventScroll: true })
  }, [isOpen])
  return openerRef
}
