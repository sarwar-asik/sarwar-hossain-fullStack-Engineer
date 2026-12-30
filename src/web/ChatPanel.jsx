import { useEffect, useRef, useState } from 'react'
import { Composer, Log, Starters, statusOf } from '../chat/ChatParts'
import { useChat } from '../chat/useChat'
import '../chat/answer.css'
import Icon from '../shared/Icon'
import Orb from '../shared/Orb'
import './chat.css'

/**
 * The chat, in a panel above its button. It stays mounted once opened, so opening and closing
 * are plain CSS transitions that can turn around halfway. The page behind it stays usable.
 */
export default function ChatPanel({ isOpen, draft, onClose, onMatch }) {
  const chat = useChat(draft)
  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const [isPlaced, setIsPlaced] = useState(false)
  const isShown = isOpen && isPlaced

  useEffect(() => {
    // Drawn closed once, so the first opening moves too
    const frame = requestAnimationFrame(() => {
      panelRef.current.getBoundingClientRect()
      setIsPlaced(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!isShown) return
    inputRef.current.focus({ preventScroll: true })
    const onKey = (event) => event.key === 'Escape' && !event.isComposing && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isShown, onClose])

  function askStarter(text) {
    inputRef.current.focus({ preventScroll: true }) // the pressed button is about to disappear
    chat.ask(text)
  }

  return (
    <section id="chat" ref={panelRef} className={isShown ? 'chat is-open' : 'chat'} role="dialog" aria-label="Chat with Sarwar’s AI" inert={!isShown}>
      <header className="chat-head">
        <Orb size="40px" className={chat.isBusy ? 'think' : ''} />
        <div className="who">
          <b>Sarwar’s AI</b>
          <span>{statusOf(chat.isBusy)}</span>
        </div>
        <button type="button" className="shut" onClick={onClose} aria-label="Close the chat">
          <Icon name="close" size={20} />
        </button>
      </header>
      <Log messages={chat.messages} isBusy={chat.isBusy} orbSize="64px">
        <Starters ask={askStarter} onMatch={onMatch} className="starters" />
      </Log>
      <Composer chat={chat} inputRef={inputRef} onMatch={onMatch} />
    </section>
  )
}
