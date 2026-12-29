import { useCallback, useEffect, useRef, useState } from 'react'
import experience from '../data/experience.json'
import { SETTLED, animateIn, buzz, isCalm } from './env'

const NOW = experience.findIndex((stop) => stop.when === 'Now')

/** The career slider. `play` runs it from the first year to now, once, unless the visitor got there first. */
export function useCareer({ selector, slide, duration }) {
  const rootRef = useRef(null)
  const [stop, setStop] = useState(NOW)
  const shown = useRef(NOW)
  const isTaken = useRef(false)
  const timers = useRef([])

  useEffect(() => {
    if (shown.current === stop) return
    const direction = stop > shown.current ? 1 : -1
    shown.current = stop
    animateIn(rootRef.current.querySelectorAll(selector), [{ transform: `translateX(${direction * slide}px)`, opacity: 0 }, SETTLED], { duration })
  }, [stop, selector, slide, duration])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const play = useCallback(() => {
    if (isTaken.current || isCalm()) return
    isTaken.current = true
    setStop(0)
    for (let year = 1; year <= NOW; year++) timers.current.push(setTimeout(() => setStop(year), year * 480))
  }, [])

  const choose = useCallback((next) => {
    isTaken.current = true
    timers.current.forEach(clearTimeout)
    buzz()
    setStop(next)
  }, [])

  const { when, title, did, where } = experience[stop]
  const sliderProps = {
    type: 'range',
    min: 0,
    max: experience.length - 1,
    step: 1,
    value: stop,
    onInput: (event) => choose(Number(event.currentTarget.value)),
    onPointerDown: () => choose(stop),
    'aria-label': 'Move through my experience',
    'aria-valuetext': when,
    style: { '--p': `${stop * 33.34}%` },
  }
  return { rootRef, stop, when, title, did, where, isNext: stop === experience.length - 1, choose, play, sliderProps }
}
