import { useEffect, useRef } from 'react'
import assistant from '../data/assistant.json'
import { mailLink } from '../shared/useContact'
import Icon from '../shared/Icon'
import Orb from '../shared/Orb'
import { splitAnswer } from './useChat'

const REEL = ['Hmm.', 'Yes.', 'No.', 'Maybe.', 'Hmm.']

export const statusOf = (isBusy) => (isBusy ? 'Checking his work' : 'Knows his real work')

export function Starters({ ask, className }) {
  return (
    <div className={className}>
      {assistant.starters.map((text) => (
        <button key={text} type="button" className="btn quiet starter" onClick={() => ask(text)}>
          {text}
        </button>
      ))}
    </div>
  )
}

function Answer({ message, isWaiting }) {
  const { verdict, say } = splitAnswer(message.answer)
  // A few letters may still grow into a verdict, so keep the reel turning until that is settled
  if (isWaiting && !verdict && say.length <= 16) {
    return (
      <>
        <div className="verdict" aria-hidden="true">
          <div className="reel">
            {REEL.map((word, i) => (
              <div key={i}>{word}</div>
            ))}
          </div>
        </div>
        <p className="say-more" />
      </>
    )
  }
  return (
    <>
      {verdict && (
        <div className="verdict">
          <div className="landed">{verdict}</div>
        </div>
      )}
      <p className="say-more">{say}</p>
      {message.problem && message.problem !== 'minute' && (
        <a className="btn mail-instead" href={mailLink('A question from your website', message.question)}>
          Email this question
        </a>
      )}
    </>
  )
}

/** The conversation. Answers are always plain text. */
export function Log({ messages, isBusy, orbSize, children }) {
  const logRef = useRef(null)
  const last = messages.at(-1)

  useEffect(() => {
    logRef.current.scrollTop = logRef.current.scrollHeight
  }, [messages])

  return (
    <div className="log" ref={logRef} tabIndex={0} role="group" aria-label="Conversation">
      {!last && (
        <div className="empty">
          <Orb size={orbSize} />
          <h2>Test me. What do you need Sarwar to do?</h2>
          {children}
        </div>
      )}
      {messages.map((message, i) => (
        <div key={i} className="turn">
          <div className="asked">
            <p>{message.question}</p>
          </div>
          <Answer message={message} isWaiting={isBusy && message === last} />
        </div>
      ))}
      <p className="vh" aria-live="polite">
        {!isBusy && last ? last.answer : ''}
      </p>
    </div>
  )
}

export function Composer({ chat, inputRef }) {
  function send(event) {
    event.preventDefault()
    chat.ask(chat.draft)
  }
  return (
    <form className="composer" onSubmit={send}>
      <div className="composer-box">
        <label className="vh" htmlFor="say">
          Your question
        </label>
        <input
          id="say"
          ref={inputRef}
          className="say"
          type="text"
          maxLength={500}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Can he…"
          value={chat.draft}
          onInput={(event) => chat.setDraft(event.currentTarget.value)}
        />
        <button type="submit" className="go" aria-label="Send">
          <Icon name="up" weight={2.6} />
        </button>
      </div>
      <p className="small-print">Answers by AI, through Groq. It can be wrong.</p>
    </form>
  )
}
