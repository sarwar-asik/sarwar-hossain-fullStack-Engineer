const START = 6
let from = null

/**
 * Props for an element that is dragged sideways. Chrome takes the end of such a drag for a fling and swallows
 * a tap in the next second, unless the page claims the movement. Up and down stays with the browser.
 */
export const sidewaysProps = {
  onTouchStart(event) {
    from = event.touches.length === 1 ? event.touches[0] : null
  },
  onTouchMove(event) {
    if (!from || event.touches.length > 1 || !event.cancelable) return
    const across = Math.abs(event.touches[0].clientX - from.clientX)
    if (across > START && across > Math.abs(event.touches[0].clientY - from.clientY)) event.preventDefault()
  },
}
