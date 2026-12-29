import { isCalm } from '../shared/env'

/** Moves an element, following a finger (no easing) or gliding to its place. */
export function slide(element, transform, isGliding, extra = {}) {
  if (!element) return
  const timing = isGliding && !isCalm() ? '.46s cubic-bezier(.22,1,.3,1)' : '0s'
  element.style.transition = ['transform', ...Object.keys(extra)].map((name) => `${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)} ${timing}`).join(', ')
  Object.assign(element.style, { transform, ...extra })
}

export const GLIDE_MS = 460
