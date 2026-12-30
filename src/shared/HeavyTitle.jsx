import { useRef } from 'react'
import { animateIn } from './env'
import { useFirstView } from './useFirstView'

const LANDS_AT_MS = 620
const DROP = [
  { transform: 'none', easing: 'cubic-bezier(.3,0,.3,1)' },
  { transform: 'rotate(-9deg)', offset: 0.42, easing: 'cubic-bezier(.6,0,1,.7)' },
  { transform: 'none', offset: 0.62, easing: 'ease-out' },
  { transform: 'rotate(-1.8deg)', offset: 0.76, easing: 'ease-in' },
  { transform: 'none' },
]
const JOLT = [{ transform: 'none' }, { transform: 'translateY(-6px)', offset: 0.35 }, { transform: 'none' }]

/**
 * A title whose last word is heavy: it tips up, falls back, and the figures under the title jump.
 * Once when first seen, and again each time a pointer comes to it.
 */
export default function HeavyTitle({ text, className }) {
  const wordRef = useRef(null)
  const lastSpace = text.lastIndexOf(' ') + 1

  function drop() {
    const word = wordRef.current
    if (word.getAnimations?.().length) return // still falling
    animateIn([word], DROP, { duration: 1000, easing: 'linear' })
    Array.from(word.closest('section').querySelectorAll('.stats > *')).forEach((neighbour, i) => {
      animateIn([neighbour], JOLT, { duration: 260, easing: 'ease-out', delay: LANDS_AT_MS + i * 35 })
    })
  }
  const ref = useFirstView(drop)

  // The title listens, not the word: the word moves away from under the pointer
  return (
    <h2 className={className} ref={ref} onPointerEnter={drop}>
      {text.slice(0, lastSpace)}
      <span className="heavy" ref={wordRef}>
        {text.slice(lastSpace)}
      </span>
    </h2>
  )
}
