import { useEffect, useRef, useState } from 'react'
import { CUT, Groups, JobText, Key, Score, Tabs, Tops, Trouble } from '../match/MatchParts'
import { MAX_JOB } from '../match/score'
import { EXAMPLE, readClipboard, sayingOf, useMatch } from '../match/useMatch'
import Icon from '../shared/Icon'
import Orb from '../shared/Orb'
import { buzz, isCalm } from '../shared/env'
import './match.css'

const NO_CLIPBOARD = 'Press and hold in the box, then choose Paste.'

function Top({ onClose, closeRef, children }) {
  return (
    <div className="match-bar">
      {children}
      <button type="button" className="match-shut" aria-label="Close" ref={closeRef} onClick={onClose}>
        <Icon name="close" />
      </button>
    </div>
  )
}

function Paste({ match, onClose }) {
  const boxRef = useRef(null)
  const closeRef = useRef(null)
  const [note, setNote] = useState(null)
  const isBlank = !match.text.trim()
  // Not the box: that would open the keyboard over the page
  useEffect(() => closeRef.current.focus({ preventScroll: true }), [])

  async function paste() {
    const text = await readClipboard()
    if (text) return match.check(text)
    boxRef.current?.focus({ preventScroll: true })
    setNote(NO_CLIPBOARD)
  }

  return (
    <form
      className="match-page"
      onSubmit={(event) => {
        event.preventDefault()
        match.check()
      }}
    >
      <Top onClose={onClose} closeRef={closeRef} />
      <h2 className="match-title">Does your job fit Sarwar?</h2>
      <label className="match-box">
        <span className="vh">Job post</span>
        <textarea
          ref={boxRef}
          maxLength={MAX_JOB}
          spellCheck={false}
          placeholder="Paste the job post here"
          value={match.text}
          onInput={(event) => {
            setNote(null)
            match.write(event.currentTarget.value)
          }}
        />
      </label>
      <Trouble match={match} note={note} className="match-trouble" />
      <div className="match-do">
        {isBlank ? (
          <>
            <button key="paste" type="button" className="match-main press" onClick={paste}>
              Paste and check
            </button>
            <button key="example" type="button" className="match-link" onClick={() => match.check(EXAMPLE)}>
              See an example
            </button>
          </>
        ) : (
          <>
            <button key="check" type="submit" className="match-main press">
              Check the fit
            </button>
            <button key="clear" type="button" className="match-link" onClick={match.again}>
              Clear
            </button>
          </>
        )}
      </div>
      <p className="match-note">AI reads it through Groq. This site doesn’t keep it.</p>
    </form>
  )
}

function Reading({ match, onClose }) {
  const { hits, seen } = match
  const closeRef = useRef(null)
  useEffect(() => closeRef.current.focus({ preventScroll: true }), [])
  return (
    <div className="match-page">
      <Top onClose={onClose} closeRef={closeRef} />
      <div className="match-reading">
        <Orb size="92px" className="think" />
        <Score match={match} className="match-score" />
        <div className={hits.length ? 'match-progress' : 'match-progress is-waiting'}>
          <i style={hits.length ? { transform: `scaleX(${seen / hits.length})` } : undefined} />
        </div>
        <p className="match-now">{sayingOf(match.now)}</p>
        <p className="vh" role="status">
          Reading your job
        </p>
      </div>
    </div>
  )
}

function Mark({ kind }) {
  return <i className={`is-${kind}`}>{kind === 'ask' ? '?' : <Icon name={kind === 'instead' ? 'swap' : 'tick'} size={16} weight={kind === 'instead' ? 2.8 : 3.4} />}</i>
}

function Result({ match, onClose, onAsk }) {
  const { hits, summary, isCut } = match
  const [isText, setIsText] = useState(false)
  const [chosen, setChosen] = useState(-1)
  const titleRef = useRef(null)
  const viewRef = useRef(null)
  useEffect(() => titleRef.current.focus({ preventScroll: true }), [])

  // Shows the row of the word that was tapped
  useEffect(() => {
    if (chosen < 0 || isText) return
    viewRef.current.querySelector(`[data-hit="${chosen}"]`).scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' })
  }, [chosen, isText])

  function show(next) {
    buzz()
    setChosen(-1)
    setIsText(next)
    // The tabs stay at the top while scrolling, so the other view has to start right under them
    if (viewRef.current.getBoundingClientRect().top < 0) viewRef.current.scrollIntoView({ block: 'start' })
  }

  function pick(index) {
    buzz()
    setIsText(false)
    setChosen(index)
  }

  return (
    <div className="match-page is-result">
      <Top onClose={onClose}>
        <button type="button" className="match-link" onClick={match.again}>
          New job
        </button>
      </Top>
      <Score match={match} className="match-score" />
      <div className="match-blocks" aria-hidden="true">
        {hits.map(({ key, kind }) => (
          <i key={key} className={`is-${kind}`} />
        ))}
      </div>
      <Key hits={hits} />
      <h2 className="match-say" ref={titleRef} tabIndex={-1}>
        <span className="vh">{summary.percent} percent match. </span>
        {summary.title}
      </h2>
      <p className="match-why">
        {summary.why}
        {isCut && ` ${CUT}`}
      </p>
      <div className="match-view" ref={viewRef}>
        <Tabs isText={isText} onText={show} />
        {isText ? (
          <div className="match-text">
            <JobText match={match} onPick={pick} />
          </div>
        ) : (
          <>
            <Tops match={match} onPick={pick} />
            <Groups hits={hits} chosen={chosen} Mark={Mark} />
          </>
        )}
      </div>
      <div className="match-foot">
        <a className="match-main press" href={match.mailTo}>
          Email Sarwar
        </a>
        <button type="button" className="match-ask" aria-label="Ask his AI about this" onClick={() => onAsk(match.question)}>
          <Orb size="56px" />
        </button>
      </div>
    </div>
  )
}

/** The job match, over the whole app. `start` is a text to read at once. */
export default function MatchPage({ start, onClose, onAsk }) {
  const match = useMatch(start)
  const Stage = { paste: Paste, read: Reading, done: Result }[match.stage]
  return (
    <section className="match" role="dialog" aria-modal="true" aria-label="Job match">
      <Stage match={match} onClose={onClose} onAsk={onAsk} />
    </section>
  )
}
