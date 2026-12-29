import { useEffect, useRef, useState } from 'react'
import { buzz, isCalm } from './env'

const WALK_MS = 850
const SWIPE = 36

/** The steps of one project. Projects without pictures walk through their steps once by themselves. */
export function useSteps(project) {
  const [at, setAt] = useState(0)
  const [ownerId, setOwnerId] = useState(project.id)
  const walk = useRef(0)
  const press = useRef(null)
  const swipedAt = useRef(0)
  const last = project.steps.length - 1

  if (ownerId !== project.id) {
    setOwnerId(project.id)
    setAt(0)
  }

  useEffect(() => {
    if (project.shots || isCalm()) return
    walk.current = setInterval(() => setAt((now) => Math.min(now + 1, last)), WALK_MS)
    const end = setTimeout(() => clearInterval(walk.current), WALK_MS * (last + 0.5))
    return () => {
      clearInterval(walk.current)
      clearTimeout(end)
    }
  }, [project, last])

  function goTo(index) {
    if (index < 0 || index > last) return
    clearInterval(walk.current)
    buzz()
    setAt(index)
  }

  const swipeProps = {
    onPointerDown: (event) => (press.current = { x: event.clientX, y: event.clientY }),
    onPointerUp(event) {
      const from = press.current
      press.current = null
      if (!from) return
      const x = event.clientX - from.x
      if (Math.abs(x) <= SWIPE || Math.abs(x) <= Math.abs(event.clientY - from.y)) return
      swipedAt.current = performance.now()
      goTo(at + (x < 0 ? 1 : -1))
    },
  }

  const tapShot = (index) => index !== at && performance.now() - swipedAt.current > 300 && goTo(index)
  return { at, goTo, swipeProps, tapShot }
}
