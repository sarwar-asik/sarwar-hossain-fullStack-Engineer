import { useEffect, useRef } from 'react'
import assistant from '../data/assistant.json'
import { mailLink } from '../shared/useContact'
import Icon from '../shared/Icon'
import Orb from '../shared/Orb'
import { partsOf, plainText } from './links'
import { questionsLeft } from './problems'
import { splitAnswer } from './useChat'

const LONGEST_QUESTION = 500 // what is longer when pasted is a job post

export const statusOf = (isBusy) => (isBusy ? 'Checking his work' : 'Knows his real work')

export function Starters({ ask, onMatch, className }) {
  return (
    <div className={className}>
      <button type="button" className="btn starter-match" aria-haspopup="dialog" onClick={() => onMatch()}>
        Match your job
      </button>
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
  // A few letters may still grow into a verdict, so keep the dots until that is settled
  if (isWaiting && !verdict && say.length <= 24) {
    return (
      <div className="dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    )
  }
  return (
    <>
      {verdict && <div className="verdict">{verdict}</div>}
      {say && (
        <p className="say-more">
          {partsOf(say).map(({ text, url }, i) =>
            url ? (
              <a key={i} href={url} target="_blank" rel="noopener">
                {text}
              </a>
            ) : (
              text
            ),
          )}
        </p>
      )}
      {message.problem && message.problem !== 'minute' && message.problem !== 'busy' && (
        <a className="btn mail-instead" href={mailLink('A question from your website', message.question)}>
          Email this question
        </a>
      )}
    </>
  )
}

/** The conversation. Answers are plain text; the only links are the ones in links.js. */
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
        {!isBusy && last ? plainText(last.answer) : ''}
      </p>
    </div>
  )
}

export function Composer({ chat, inputRef, onMatch }) {
  function send(event) {
    event.preventDefault()
    chat.ask(chat.draft)
  }
  function paste(event) {
    const text = event.clipboardData.getData('text').trim()
    if (text.length <= LONGEST_QUESTION) return
    event.preventDefault()
    onMatch(text)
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
          maxLength={LONGEST_QUESTION}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Can he…"
          value={chat.draft}
          onInput={(event) => chat.setDraft(event.currentTarget.value)}
          onPaste={paste}
        />
        <button type="submit" className="go" aria-label="Send">
          <Icon name="up" weight={2.6} />
        </button>
      </div>
      <p className="small-print">
        <b>{questionsLeft(chat.left)}</b> Answers by AI, through Groq. It can be wrong.
      </p>
    </form>
  )
}
