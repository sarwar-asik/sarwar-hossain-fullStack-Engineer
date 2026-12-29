import { useEffect } from 'react'

const READ_THRESHOLD = 0.2

/** Counts a visit once the reader has scrolled a fifth of the page. Skipped in development. */
export function useVisitPing() {
  useEffect(() => {
    if (import.meta.env.DEV) return

    function check() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable <= 0 || window.scrollY / scrollable < READ_THRESHOLD) return
      window.removeEventListener('scroll', check)
      fetch('/api/visitors').catch(() => {
        // Counting is best effort and must never affect the page
      })
    }

    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])
}
