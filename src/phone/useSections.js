import { useCallback, useEffect, useRef, useState } from 'react'
import { isCalm } from '../shared/env'

/** One long page of sections: scroll through them, or jump to one. Tells which one is on screen. */
export function useSections() {
  const pagerRef = useRef(null)
  const goal = useRef(null)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const pager = pagerRef.current
    const release = () => (goal.current = null)

    function onScroll() {
      const sections = Array.from(pager.children)
      if (goal.current !== null) {
        // On the way to a section, the ones passed by do not light up in the bar
        if (Math.abs(sections[goal.current].offsetTop - pager.scrollTop) > 2) return
        release()
      }
      const middle = pager.scrollTop + pager.clientHeight / 2
      setCurrent(sections.filter((section) => section.offsetTop <= middle).length - 1)
    }

    pager.addEventListener('scroll', onScroll, { passive: true })
    pager.addEventListener('pointerdown', release)
    pager.addEventListener('wheel', release, { passive: true })
    return () => {
      pager.removeEventListener('scroll', onScroll)
      pager.removeEventListener('pointerdown', release)
      pager.removeEventListener('wheel', release)
    }
  }, [])

  const goTo = useCallback((index) => {
    const pager = pagerRef.current
    const top = pager.children[index].offsetTop
    setCurrent(index)
    if (Math.abs(top - pager.scrollTop) < 1) return
    goal.current = index
    pager.scrollTo({ top, behavior: isCalm() ? 'auto' : 'smooth' })
  }, [])

  return { pagerRef, current, goTo }
}
