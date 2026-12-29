import { useEffect, useRef, useState } from 'react'
import { CHAT_ERRORS, useChatbot } from '../../hooks/useChatbot'
import { closeOnBackdrop, useModalDialog } from '../../hooks/useModalDialog'

const SUGGESTIONS = [
  'What hard problems has Sarwar solved with payments?',
  'How is AI used in Sarwar’s work?',
  'Is Sarwar open to a new role?',
]

function Message({ role, content }) {
  const isUser = role === 'user'
  return (
    <li className={isUser ? 'ml-10 rounded-xl bg-brand px-4 py-3 text-white' : 'mr-6'}>
      <span className="sr-only">{isUser ? 'You asked: ' : 'Answer: '}</span>
      <span className="whitespace-pre-wrap">{content}</span>
    </li>
  )
}

export default function AskDialog({ isOpen, onClose }) {
  const dialogRef = useModalDialog(isOpen)
  const logRef = useRef(null)
  const [draft, setDraft] = useState('')
  const { messages, isAnswering, error, ask, clear } = useChatbot()
  const isWaiting = isAnswering && messages.at(-1)?.role === 'user'

  useEffect(() => {
    if (isOpen) logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [isOpen, messages, error])

  function submit(event) {
    event.preventDefault()
    if (!draft.trim() || isAnswering) return
    ask(draft)
    setDraft('')
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} onClick={closeOnBackdrop(onClose)} aria-labelledby="ask-heading" className="sheet-dialog">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-sheet py-2 pl-5 pr-2">
          <h2 id="ask-heading" className="text-xl font-semibold">Ask about Sarwar</h2>
          <div className="flex">
            {messages.length > 0 && (
              <button type="button" className="min-h-12 px-3 font-semibold" onClick={clear}>Clear</button>
            )}
            <button type="button" className="min-h-12 px-3 font-semibold" onClick={onClose}>Close</button>
          </div>
        </header>

        <div ref={logRef} className="flex-1 overflow-y-auto overscroll-contain p-5">
          <p className="type-small text-ink-soft">
            An AI model answers from what is written on this site. It can be wrong, so email Sarwar about anything that
            matters. Questions are processed by Groq.
          </p>

          {messages.length === 0 && (
            <ul className="mt-6 space-y-3">
              {SUGGESTIONS.map((text) => (
                <li key={text}>
                  <button type="button" className="btn btn-ink w-full !justify-start !text-left" onClick={() => ask(text)}>{text}</button>
                </li>
              ))}
            </ul>
          )}

          <ul className="mt-6 space-y-5" aria-live="polite" aria-busy={isAnswering}>
            {messages.map((message, i) => <Message key={i} {...message} />)}
          </ul>
          {isWaiting && <p className="mt-5 text-ink-soft">Looking that up…</p>}
          {error && <p role="alert" className="mt-5 rounded-lg border-2 border-accent p-4 font-medium">{CHAT_ERRORS[error]}</p>}
        </div>

        <form onSubmit={submit} className="flex gap-3 border-t border-line bg-sheet p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <label htmlFor="ask-input" className="sr-only">Your question</label>
          <input
            id="ask-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Your question"
            className="min-h-12 min-w-0 flex-1 rounded-lg border-2 border-ink-soft bg-page px-3 placeholder:text-ink-soft"
          />
          <button type="submit" className="btn btn-brand" disabled={isAnswering || !draft.trim()}>Ask</button>
        </form>
      </div>
    </dialog>
  )
}
