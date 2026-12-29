/**
 * Dialogs and pages that open on top. Each adds a step to the browser history,
 * so the back button (and the back gesture on Android) closes it instead of leaving the site.
 */
const closers = []

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => closers.pop()?.())
}

export function openLayer(onClose) {
  closers.push(onClose)
  history.pushState({ layer: closers.length }, '')
}

/** Closes the top layer. The popstate listener then runs its onClose. */
export function closeLayer() {
  if (closers.length) history.back()
}
