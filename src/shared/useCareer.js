import { useCallback, useEffect, useRef, useState } from 'react'
import experience from '../data/experience.json'
import { animateIn, buzz, isCalm } from './env'

const STEP_MS = 750

let count = 0
/** The companies, oldest first. Each role knows which step of the climb it is. */
export const firms = experience.map((firm) => ({
  ...firm,
  roles: firm.roles.map((role, i) => ({ ...role, step: count++, isPromotion: i > 0 })),
}))
/** The step after the last role: the visitor's own team. */
export const NEXT = count
const NOW = NEXT - 1

const DEEDS = [{ transform: 'translateY(8px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }]
const POP = [{ transform: 'scale(.7)' }, { transform: 'scale(1.1)', offset: 0.55 }, { transform: 'none' }]

/**
 * The climb from the first role to now. `play` runs it once, unless the visitor got there first.
 * `move(root, step, from)` is what else the layout moves when the step changes.
 */
export function useCareer(move) {
  const rootRef = useRef(null)
  const [step, setStep] = useState(NOW)
  const shown = useRef(NOW)
  const isTaken = useRef(false)
  const timers = useRef([])

  useEffect(() => {
    if (shown.current === step) return
    const root = rootRef.current
    const tread = root.querySelector(`[data-tread="${step}"]`)
    animateIn(tread.querySelectorAll('.deed'), DEEDS, { duration: 260, delay: 120 })
    animateIn(tread.querySelectorAll('.promoted'), POP, { duration: 420, delay: 260 })
    move?.(root, tread, step - shown.current)
    shown.current = step
  }, [step, move])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const play = useCallback(() => {
    if (isTaken.current || isCalm()) return
    isTaken.current = true
    setStep(0)
    for (let next = 1; next <= NOW; next++) timers.current.push(setTimeout(() => setStep(next), next * STEP_MS))
  }, [])

  const choose = useCallback((next) => {
    isTaken.current = true
    timers.current.forEach(clearTimeout)
    setStep(next)
  }, [])

  /** For the element of one step: a tap chooses it, and so does a mouse that comes over it. */
  const stepProps = (own) => ({
    'data-tread': own,
    onClick() {
      buzz()
      choose(own)
    },
    onPointerEnter: (event) => event.pointerType === 'mouse' && choose(own),
  })

  return { rootRef, step, stepProps, choose, play }
}
