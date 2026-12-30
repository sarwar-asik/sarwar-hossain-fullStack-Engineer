import { useEffect, useRef } from 'react'
import { SETTLED, animateIn } from './env'

const RISE = [{ transform: 'translateY(9px)', opacity: 0 }, SETTLED]

/** Lets the element, or what `selector` finds in it, rise in whenever `value` changes, but not on the first render. */
export function useChangeMotion(value, selector) {
  const ref = useRef(null)
  const shown = useRef(value)
  useEffect(() => {
    if (shown.current === value) return
    shown.current = value
    animateIn(selector ? ref.current.querySelectorAll(selector) : [ref.current], RISE, { duration: 200 })
  }, [value, selector])
  return ref
}
