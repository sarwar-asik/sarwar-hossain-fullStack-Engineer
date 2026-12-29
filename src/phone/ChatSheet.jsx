import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Composer, Log, Starters, statusOf } from '../chat/ChatParts'
import { useChat } from '../chat/useChat'
import '../chat/verdict.css'
import Orb from '../shared/Orb'
import './chat.css'
import { GLIDE_MS, slide } from './slide'
import { usePan } from './usePan'

/** The chat, on a sheet that slides up. Drag its top down to close it. */
export default function ChatSheet({ isOpen, stageRef, onClose, onGone }) {
  const chat = useChat()
  const sheetRef = useRef(null)
  const scrimRef = useRef(null)
  const doneRef = useRef(null)

  // `away` is 0 when the sheet is up and 1 when it is gone. The page behind sinks back as it rises.
  const place = useCallback(
    (away, isGliding) => {
      const up = 1 - away
      slide(sheetRef.current, `translateY(${away * 100}%)`, isGliding)
      slide(scrimRef.current, 'none', isGliding, { opacity: 0.38 * up })
      slide(stageRef.current, up ? `translateY(${14 * up}px) scale(${1 - 0.07 * up})` : 'none', isGliding, { borderRadius: `${30 * up}px` })
    },
    [stageRef],
  )

  useLayoutEffect(() => {
    place(1, false)
    sheetRef.current.getBoundingClientRect()
  }, [place])

  useEffect(() => {
    place(isOpen ? 0 : 1, true)
    if (isOpen) {
      doneRef.current.focus({ preventScroll: true })
      return
    }
    const timer = setTimeout(onGone, GLIDE_MS)
    return () => clearTimeout(timer)
  }, [isOpen, place, onGone])

  const pan = usePan({
    axis: 'y',
    ignore: 'button',
    onMove: (distance) => place(Math.max(0, distance) / sheetRef.current.clientHeight, false),
    onEnd: (distance, speed) => (distance > 150 || speed > 0.55 ? onClose() : place(0, true)),
  })

  return (
    <>
      <div className="scrim" ref={scrimRef} onClick={onClose} />
      <div className="sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label="Chat with Sarwar’s AI" inert={!isOpen} onKeyDown={(event) => event.key === 'Escape' && onClose()}>
        <div className="grab" {...pan}>
          <div className="handle" aria-hidden="true" />
          <div className="sheet-head">
            <Orb size="42px" className={chat.isBusy ? 'think' : ''} />
            <div className="who">
              <b>Sarwar’s AI</b>
              <span>{statusOf(chat.isBusy)}</span>
            </div>
            <button type="button" ref={doneRef} onClick={onClose}>
              Done
            </button>
          </div>
        </div>
        <Log messages={chat.messages} isBusy={chat.isBusy} orbSize="128px" />
        <Starters ask={chat.ask} className="chips" />
        <Composer chat={chat} />
      </div>
    </>
  )
}
