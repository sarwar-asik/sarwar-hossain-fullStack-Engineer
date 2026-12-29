import { useEffect, useRef } from 'react'
import gallery from '../data/gallery.json'
import Icon from '../shared/Icon'
import Picture from '../shared/Picture'
import { isCalm, isIdleStill } from '../shared/env'
import { sidewaysProps } from '../shared/sideways'
import { globe, ratios, rows } from './cloudLayout'

const REST_TILT = -0.18
const REST_SPEED = 0.2
const MAX_TILT = 0.9
const clampTilt = (value) => Math.max(-MAX_TILT, Math.min(MAX_TILT, value))

/** Moves the photo buttons. Runs only while the cloud is on screen and something still has to move. */
function createEngine(stage) {
  const nodes = Array.from(stage.querySelectorAll('.ph'))
  const turn = { x: REST_TILT, y: 0.4 }
  const speed = { x: 0, y: isIdleStill() ? 0 : REST_SPEED }
  const now = []
  let choice = { list: null, isOpen: false }
  let press = null
  let size = { width: 0, height: 0 }
  let baseHeight = 0
  let isVisible = false
  let frame = 0
  let last = 0

  function spin(seconds) {
    const restSpeed = isIdleStill() ? 0 : REST_SPEED
    turn.y += speed.y * seconds
    turn.x = clampTilt(turn.x + speed.x * seconds)
    const slowing = Math.exp(-1.8 * seconds)
    speed.y = restSpeed + (speed.y - restSpeed) * slowing
    speed.x *= slowing
    turn.x += (REST_TILT - turn.x) * (1 - Math.exp(-0.5 * seconds))
  }

  function place(node, i, goal, share) {
    const at = (now[i] ??= { ...goal })
    let moved = 0
    for (const key of ['x', 'y', 'height', 'opacity']) {
      const change = (goal[key] - at[key]) * share
      at[key] += change
      moved += Math.abs(change)
    }
    node.style.transform = `translate(-50%,-50%) translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) scale(${(at.height / baseHeight).toFixed(4)})`
    // These repaint or restack, so they are only written when they really change
    const opacity = at.opacity.toFixed(2)
    const radius = Math.round(Math.min(40, ((baseHeight === 220 ? 14 : 18) * baseHeight) / Math.max(40, at.height)) / 5) * 5
    if (at.shownOpacity !== opacity) node.style.opacity = at.shownOpacity = opacity
    if (at.shownRadius !== radius) node.style.borderRadius = `${(at.shownRadius = radius)}px`
    if (at.shownLayer !== goal.layer) node.style.zIndex = at.shownLayer = goal.layer
    return moved
  }

  function step(time) {
    const seconds = Math.min(0.04, (time - last) / 1000)
    last = time
    const { width, height } = size
    const isSmall = width < 720
    const { list, isOpen } = choice
    if (!list && !press?.isDrag) spin(seconds)
    const goals = list ? rows(list, isOpen, width, height, isSmall) : globe(turn, width, height, isSmall)
    const share = isCalm() ? 1 : 1 - Math.exp(-(list ? 7.5 : 9) * seconds)
    let moved = 0
    nodes.forEach((node, i) => (moved += place(node, i, goals[i], share)))
    const isTurning = !list && Math.abs(speed.y) + Math.abs(speed.x) > 0.002
    frame = isVisible && (press || isTurning || moved > 0.05) ? requestAnimationFrame(step) : 0
  }

  function wake() {
    if (frame || !size.width || !isVisible) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  const resizer = new ResizeObserver(([entry]) => {
    size = entry.contentRect
    if (!size.width || !size.height) return
    const base = size.width < 720 ? 220 : 400
    if (base !== baseHeight) {
      baseHeight = base
      nodes.forEach((node, i) => Object.assign(node.style, { height: `${base}px`, width: `${base * ratios[i]}px` }))
    }
    if (!now.length) globe(turn, size.width, size.height, size.width < 720).forEach((goal, i) => place(nodes[i], i, goal, 1))
    wake()
  })
  resizer.observe(stage)
  const watcher = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting
    wake()
  })
  watcher.observe(stage)

  return {
    choose(next) {
      choice = next
      wake()
    },
    down(event) {
      press = { from: event.clientX, fromY: event.clientY, x: event.clientX, y: event.clientY, isDrag: false, at: 0 }
      wake()
    },
    move(event) {
      if (!press) return
      if (!press.isDrag) {
        if (Math.hypot(event.clientX - press.from, event.clientY - press.fromY) < 7) return
        press.isDrag = true
        stage.setPointerCapture(event.pointerId)
      }
      const dx = event.clientX - press.x
      const dy = event.clientY - press.y
      Object.assign(press, { x: event.clientX, y: event.clientY, at: performance.now() })
      if (choice.list) return
      speed.y = (dx / size.width) * 190
      speed.x = (-dy / size.width) * 120
      turn.y += (dx / size.width) * 3.2
      turn.x = clampTilt(turn.x - (dy / size.width) * 2)
    },
    /** Returns how far the photos were dragged sideways, or null for a plain tap. */
    up(event) {
      const ended = press
      press = null
      if (!ended?.isDrag) return null
      if (performance.now() - ended.at > 90) speed.x = speed.y = 0
      wake()
      return event.clientX - ended.from
    },
    stop() {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
    },
  }
}

/** The photo cloud: drag to spin, tap to open. Searching lines up the photos that fit. */
export default function PhotoCloud({ search, sizes }) {
  const stageRef = useRef(null)
  const engine = useRef(null)
  const wasDragged = useRef(false)
  const { focus, found } = search

  useEffect(() => {
    engine.current = createEngine(stageRef.current)
    return () => engine.current.stop()
  }, [])

  useEffect(() => {
    const list = focus >= 0 ? [focus] : found
    engine.current.choose({ list: list?.length ? list : null, isOpen: focus >= 0 })
  }, [focus, found])

  function release(event) {
    const dragged = engine.current.up(event)
    if (dragged === null) return
    wasDragged.current = true
    setTimeout(() => (wasDragged.current = false))
    if (focus >= 0 && Math.abs(dragged) > 40) search.step(dragged < 0 ? 1 : -1)
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') search.clear()
    if (focus < 0) return
    if (event.key === 'ArrowRight') search.step(1)
    if (event.key === 'ArrowLeft') search.step(-1)
  }

  return (
    <div
      className="space"
      data-own-gesture
      ref={stageRef}
      onPointerDown={(event) => engine.current.down(event)}
      onPointerMove={(event) => engine.current.move(event)}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
      {...sidewaysProps}
    >
      {gallery.photos.map((photo, i) => (
        <button key={photo.image} type="button" className="ph" aria-label={`${photo.caption}: ${photo.alt}`} aria-pressed={focus === i} onClick={() => !wasDragged.current && search.toggleFocus(i)}>
          <Picture name={photo.image} sizes={focus === i ? sizes.open : sizes.small} />
        </button>
      ))}
      {focus >= 0 && (
        <div className="caption">
          <button type="button" className="go" aria-label="Previous photo" onClick={() => search.step(-1)}>
            <Icon name="left" size={sizes.icon} />
          </button>
          <span aria-live="polite">{gallery.photos[focus].caption}</span>
          <button type="button" className="go" aria-label="Next photo" onClick={() => search.step(1)}>
            <Icon name="right" size={sizes.icon} />
          </button>
        </div>
      )}
    </div>
  )
}
