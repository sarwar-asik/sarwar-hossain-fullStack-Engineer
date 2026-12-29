import { useEffect, useRef } from 'react'

const PIXELS_PER_SECOND = 32
const RESUME_AFTER_MS = 1500

/**
 * Drifts a horizontally scrollable list sideways for ever. The list must hold its items twice, so that jumping back
 * by one set is invisible. It is ordinary scrolling, so swiping still works: the drift waits until the reader is done.
 */
export function useAutoScroll({ isPlaying, direction }) {
  const ref = useRef(null)

  useEffect(() => {
    const list = ref.current
    if (!list || !isPlaying) return

    const half = list.children.length / 2
    const setWidth = () => list.children[half].offsetLeft - list.children[0].offsetLeft
    let position = list.scrollLeft
    let lastTime = null
    let resumeAt = 0
    let isHeld = false
    let frame = null

    function step(time) {
      frame = requestAnimationFrame(step)
      const elapsed = Math.min(time - (lastTime ?? time), 100)
      lastTime = time

      // The list is not where the drift left it, so the reader is scrolling
      if (Math.abs(list.scrollLeft - position) > 2) {
        position = list.scrollLeft
        resumeAt = time + RESUME_AFTER_MS
      }
      if (isHeld || time < resumeAt) return

      const width = setWidth()
      position = (position + (direction * PIXELS_PER_SECOND * elapsed) / 1000 + width) % width
      list.scrollLeft = position
    }

    const hold = () => { isHeld = true }
    const release = () => { isHeld = false }
    const holdOnHover = (event) => { if (event.pointerType === 'mouse') hold() }
    // Keyboard focus only: closing a photo by touch also returns focus here, and must not stop the row
    const holdOnFocus = (event) => { if (event.target.matches(':focus-visible')) hold() }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      lastTime = null
      if (entry.isIntersecting) frame = requestAnimationFrame(step)
    })
    observer.observe(list)

    const listeners = [
      ['touchstart', hold], ['touchend', release], ['touchcancel', release],
      ['pointerenter', holdOnHover], ['pointerleave', release],
      ['focusin', holdOnFocus], ['focusout', release],
    ]
    listeners.forEach(([type, fn]) => list.addEventListener(type, fn, { passive: true }))

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      listeners.forEach(([type, fn]) => list.removeEventListener(type, fn))
    }
  }, [isPlaying, direction])

  return ref
}
