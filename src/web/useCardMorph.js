import { useCallback, useRef } from 'react'
import { flushSync } from 'react-dom'
import { isCalm } from '../shared/env'

const name = (element, value) => element && (element.style.viewTransitionName = value)

/**
 * Lets a project card grow into its page, and shrink back. `change` swaps the two.
 * Browsers without View Transitions simply make the change, and the page slides up in CSS.
 */
export function useCardMorph(rootRef) {
  const isRunning = useRef(false)

  return useCallback(
    (projectId, isOpening, change) => {
      const card = rootRef.current.querySelector(`[data-project="${projectId}"]`)
      const page = () => rootRef.current.querySelector('.pp')
      if (!document.startViewTransition || isCalm() || isRunning.current || !card) {
        change(false)
        return
      }
      isRunning.current = true
      name(isOpening ? card : page(), 'job')
      const transition = document.startViewTransition(() => {
        flushSync(() => change(true))
        name(card, isOpening ? '' : 'job')
        if (isOpening) name(page(), 'job')
      })
      const finish = () => {
        isRunning.current = false
        name(card, '')
        name(page(), '')
      }
      transition.finished.then(finish, finish)
      transition.ready.catch(() => {}) // the browser skipped the effect, for example in a hidden tab
    },
    [rootRef],
  )
}
