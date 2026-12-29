import { useEffect, useRef } from 'react'
import { Composer, Log, Starters, statusOf } from '../chat/ChatParts'
import { useChat } from '../chat/useChat'
import '../chat/verdict.css'
import Orb from '../shared/Orb'
import './chat.css'

export default function ChatDialog({ onClose }) {
  const chat = useChat()
  const inputRef = useRef(null)
  useEffect(() => inputRef.current.focus({ preventScroll: true }), [])

  return (
    <>
      <div className="over" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Chat with Sarwar’s AI" onKeyDown={(event) => event.key === 'Escape' && onClose()}>
        <div className="sheet-head">
          <Orb size="46px" className={chat.isBusy ? 'think' : ''} />
          <div className="who">
            <b>Sarwar’s AI</b>
            <span>{statusOf(chat.isBusy)}</span>
          </div>
          <button type="button" className="btn quiet" onClick={onClose}>
            Close
          </button>
        </div>
        <Log messages={chat.messages} isBusy={chat.isBusy} orbSize="116px">
          <Starters ask={chat.ask} className="starters" />
        </Log>
        <Composer chat={chat} inputRef={inputRef} />
      </div>
    </>
  )
}
