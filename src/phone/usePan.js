import { useEffect, useMemo, useRef } from 'react'

const START = 9
const FRESH_MS = 90

/**
 * Follows one finger along one axis. A drag the other way is left to the browser, so pages still scroll.
 * `onMove(distance)` runs during the drag, `onEnd(distance, speed)` once at the end, in px and px per ms.
 */
export function usePan({ axis, onMove, onEnd, ignore }) {
  const handlers = useRef({ onMove, onEnd })
  useEffect(() => {
    handlers.current = { onMove, onEnd }
  })
  const pan = useRef(null)

  return useMemo(() => {
    const along = (event) => (axis === 'y' ? event.clientY : event.clientX)
    const across = (event) => (axis === 'y' ? event.clientX : event.clientY)

    function finish(event) {
      const ended = pan.current
      pan.current = null
      if (!ended?.isLocked) return
      const isCancelled = event.type === 'pointercancel'
      const isFresh = performance.now() - ended.at < FRESH_MS
      handlers.current.onEnd(isCancelled ? 0 : ended.distance, isCancelled || !isFresh ? 0 : ended.speed)
    }

    return {
      onPointerDown(event) {
        if (!event.isPrimary || (ignore && event.target.closest(ignore))) return
        pan.current = { from: along(event), side: across(event), distance: 0, speed: 0, at: performance.now(), isLocked: false }
      },
      onPointerMove(event) {
        const now = pan.current
        if (!now) return
        const distance = along(event) - now.from
        if (!now.isLocked) {
          const sideways = Math.abs(across(event) - now.side)
          if (sideways > START && sideways > Math.abs(distance)) {
            pan.current = null
            return
          }
          if (Math.abs(distance) < START) return
          now.isLocked = true
          event.currentTarget.setPointerCapture(event.pointerId)
        }
        const time = performance.now()
        now.speed = (distance - now.distance) / Math.max(1, time - now.at)
        now.distance = distance
        now.at = time
        handlers.current.onMove(distance)
      },
      // Without this, Chrome sees a quick pull down as a fling and swallows the next tap
      ...(axis === 'y' && { onTouchMove: (event) => pan.current?.isLocked && event.preventDefault() }),
      onPointerUp: finish,
      onPointerCancel: finish,
    }
  }, [axis, ignore])
}
