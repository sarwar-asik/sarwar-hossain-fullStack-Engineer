import { useCallback, useEffect, useRef, useState } from 'react'
import { isCalm, isIdleStill } from './env'
import { sidewaysProps } from './sideways'

/** Distance from the chosen row, going the short way round a wheel of `count` rows. */
function offsetOf(index, position, count) {
  let offset = (index - position) % count
  if (offset > count / 2) offset -= count
  if (offset < -count / 2) offset += count
  return offset
}

/** Where a row sits on the wheel. Used for the prerendered page and for every frame after it. */
export function rowPose(geometry, offset, fit = 1) {
  const { shift, reach, unit, fade, fadeFar } = geometry
  const far = Math.abs(offset)
  const y = `${(Math.sin(offset * 0.5) * reach).toFixed(3)}${unit}`
  return {
    transform: `translate(${shift},${y}) rotateX(${(-offset * 28).toFixed(2)}deg) scale(${fit.toFixed(4)})`,
    opacity: (far < 1 ? 1 - (1 - fade) * far : Math.max(0, fade - fadeFar * (far - 1))).toFixed(3),
    zIndex: far < 0.5 ? 2 : 1,
  }
}

export const restingPose = (geometry, index, count) => rowPose(geometry, offsetOf(index, 0, count))

/**
 * A wheel of choices: drag it, flick it, click a row, or use the arrow keys.
 * With `geometry.drag: 'x'` it turns with a sideways drag, so that a finger moving up still scrolls the page.
 * Frames are only requested while it is moving.
 */
export function useWheel({ count, geometry, onTick }) {
  const wheelRef = useRef(null)
  const [chosen, setChosen] = useState(0)
  const engine = useRef(null)

  useEffect(() => {
    const wheel = wheelRef.current
    const rows = Array.from(wheel.children)
    const state = { position: 0, target: 0, chosen: 0, drag: null, frame: 0, last: 0, isIntro: false }
    let fits = []

    const along = (event) => (geometry.drag === 'x' ? event.clientX : event.clientY)
    const pixelsPerEm = () => parseFloat(getComputedStyle(wheel).fontSize)
    const toPixels = (value) => (geometry.unit === 'em' ? value * pixelsPerEm() : value)

    function measure() {
      const room = wheel.clientWidth - geometry.inset
      fits = rows.map((row) => Math.min(1, room / (row.offsetWidth || 1)))
      paint()
    }

    function paint() {
      rows.forEach((row, i) => Object.assign(row.style, rowPose(geometry, offsetOf(i, state.position, count), fits[i])))
      const nearest = ((Math.round(state.position) % count) + count) % count
      if (nearest === state.chosen || state.isIntro) return
      state.chosen = nearest
      setChosen(nearest)
      onTick?.()
    }

    function step(now) {
      const seconds = Math.min(0.04, (now - state.last) / 1000)
      state.last = now
      if (!state.drag) {
        const gap = state.target - state.position
        const isThere = isCalm() || Math.abs(gap) < 0.002
        state.position = isThere ? state.target : state.position + gap * (1 - Math.exp(-geometry.speed * seconds))
        if (isThere) state.isIntro = false
      }
      paint()
      state.frame = state.drag || state.position !== state.target ? requestAnimationFrame(step) : 0
    }

    function wake() {
      if (state.frame) return
      state.last = performance.now()
      state.frame = requestAnimationFrame(step)
    }

    engine.current = {
      down(event) {
        state.isIntro = false
        state.drag = { from: along(event), start: state.position, last: along(event), moved: 0, speed: 0, at: 0 }
        wake()
      },
      move(event) {
        const { drag } = state
        if (!drag) return
        const perRow = toPixels(geometry.row)
        drag.moved = Math.max(drag.moved, Math.abs(along(event) - drag.from))
        if (drag.moved > 5 && !wheel.hasPointerCapture(event.pointerId)) wheel.setPointerCapture(event.pointerId)
        drag.speed = (drag.last - along(event)) / perRow
        drag.last = along(event)
        drag.at = performance.now()
        state.position = state.target = drag.start + (drag.from - along(event)) / perRow
      },
      up(event) {
        const { drag } = state
        if (!drag) return
        state.drag = null
        if (drag.moved < 6 && event.type === 'pointerup') {
          const box = wheel.getBoundingClientRect()
          const height = (event.clientY - box.top - box.height / 2) / toPixels(geometry.reach)
          state.target = Math.round(drag.start) + Math.round(Math.asin(Math.max(-1, Math.min(1, height))) * 2)
        } else {
          const isFlick = performance.now() - drag.at < 60
          state.target = Math.round(state.position + (isFlick ? drag.speed * geometry.flick : 0))
        }
        wake()
      },
      goTo(index) {
        state.isIntro = false
        state.target += Math.round(offsetOf(index, state.target, count))
        wake()
      },
    }

    const resizer = new ResizeObserver(measure)
    resizer.observe(wheel)
    document.fonts?.ready.then(measure)

    // One full turn on arrival. It starts and ends on the row that is already showing, so nothing jumps.
    if (!isIdleStill()) {
      state.position = -count
      state.isIntro = true
      wake()
    }

    return () => {
      cancelAnimationFrame(state.frame)
      resizer.disconnect()
    }
  }, [count, geometry, onTick])

  const goTo = useCallback((index) => engine.current?.goTo(index), [])

  const wheelProps = {
    ...(geometry.drag === 'x' && sidewaysProps),
    ref: wheelRef,
    onPointerDown: (event) => engine.current?.down(event),
    onPointerMove: (event) => engine.current?.move(event),
    onPointerUp: (event) => engine.current?.up(event),
    onPointerCancel: (event) => engine.current?.up(event),
    onKeyDown(event) {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
      if (!step) return
      event.preventDefault()
      const next = (chosen + step + count) % count
      goTo(next)
      wheelRef.current.children[next].focus({ preventScroll: true })
    },
  }

  /** A pointer is handled by the wheel itself, so only a key press or a screen reader acts here. */
  const rowProps = (index) => ({
    'aria-pressed': index === chosen,
    tabIndex: index === chosen ? 0 : -1,
    onClick: (event) => event.detail === 0 && goTo(index),
  })

  return { chosen, wheelProps, rowProps }
}
