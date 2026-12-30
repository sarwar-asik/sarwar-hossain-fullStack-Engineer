import { useEffect, useRef } from 'react'

/** Calls `run(element)` once, the first time the element is well inside the screen. */
export function useFirstView(run) {
  const ref = useRef(null)
  const latest = useRef(run)
  useEffect(() => {
    latest.current = run
  })
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        latest.current(entry.target)
      },
      { threshold: 0.45, rootMargin: '0px 0px -15% 0px' }, // the tab bar covers the bottom of a phone
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return ref
}
