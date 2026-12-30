import { useEffect, useRef, useState } from 'react'
import { CUT, Groups, JobText, Key, Score, Tabs, Tops, Trouble } from '../match/MatchParts'
import { MAX_JOB } from '../match/score'
import { EXAMPLE, EXAMPLES, readClipboard, sayingOf, useMatch } from '../match/useMatch'
import Orb from '../shared/Orb'
import { isCalm } from '../shared/env'
import './match.css'

const NO_CLIPBOARD = 'Click in the box and press Ctrl+V, or ⌘V on a Mac.'
const LINE_MS = 380
const WAITING = Array.from({ length: 12 }, (_, i) => i)

const glide = () => (isCalm() ? 'auto' : 'smooth')

function Paste({ match }) {
  const boxRef = useRef(null)
  const [note, setNote] = useState(null)
  useEffect(() => boxRef.current.focus({ preventScroll: true }), [])

  async function paste() {
    const text = await readClipboard()
    boxRef.current?.focus({ preventScroll: true })
    if (text) match.write(text.slice(0, MAX_JOB))
    setNote(text ? null : NO_CLIPBOARD)
  }

  return (
    <div className="match-halves">
      <div className="match-left">
        <h2 className="match-title">Paste a job. See how well Sarwar fits.</h2>
        <p className="match-lead">You get a percentage, and the proof behind it.</p>
        <div className="match-try">
          <span>Or try one</span>
          {EXAMPLES.map(({ id, label, text }) => (
            <button key={id} type="button" className="btn quiet" onClick={() => match.check(text)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <form
        className="match-form"
        onSubmit={(event) => {
          event.preventDefault()
          setNote(null)
          match.check()
        }}
      >
        <label className="vh" htmlFor="job">
          Job description
        </label>
        <textarea
          id="job"
          ref={boxRef}
          maxLength={MAX_JOB}
          spellCheck={false}
          placeholder="Paste the job description here"
          value={match.text}
          onInput={(event) => {
            setNote(null)
            match.write(event.currentTarget.value)
          }}
        />
        <Trouble match={match} note={note} className="match-trouble" />
        <div className="match-foot">
          <p>The AI reads it through Groq. This site doesn’t keep it.</p>
          <button type="button" className="btn match-paste" onClick={paste}>
            Paste
          </button>
          <button type="submit" className={match.text.trim() ? 'btn' : 'btn is-dim'}>
            Check the fit
          </button>
        </div>
      </form>
    </div>
  )
}

const Mark = ({ kind }) => <i className={`is-${kind}`} />

const describe = ({ kind, name, quote }) => `${quote}: ${{ fit: 'match', close: 'partly', instead: `similar, ${name}`, ask: 'ask him' }[kind]}`

function Result({ match, onAsk }) {
  const { stage, hits, seen, summary, isCut } = match
  const isDone = stage === 'done'
  const sideRef = useRef(null)
  const orbRef = useRef(null)
  const titleRef = useRef(null)
  const [view, setView] = useState('list')
  const [chosen, setChosen] = useState(-1)
  const isText = !isDone || view === 'text'

  // The orb reads along: line by line while the AI thinks, then from one found word to the next
  useEffect(() => {
    if (isDone) return
    const side = sideRef.current
    const goTo = (element) => {
      if (!element) return
      const middle = element.offsetTop + element.offsetHeight / 2
      orbRef.current.style.transform = `translateY(${middle - orbRef.current.offsetHeight / 2}px)`
      side.scrollTo({ top: middle - side.clientHeight / 2, behavior: glide() })
    }
    if (hits.length) {
      goTo(side.querySelectorAll('.mark')[seen - 1])
      return
    }
    const rows = [...side.querySelectorAll('p')].filter((row) => row.textContent)
    let at = 0
    goTo(rows[0])
    if (isCalm()) return
    const timer = setInterval(() => goTo(rows[++at % rows.length]), LINE_MS)
    return () => clearInterval(timer)
  }, [isDone, hits, seen])

  useEffect(() => {
    if (!isDone) return
    titleRef.current.focus({ preventScroll: true })
  }, [isDone])

  useEffect(() => {
    if (isDone) sideRef.current.scrollTop = 0
  }, [isDone, isText])

  useEffect(() => {
    if (chosen < 0 || isText) return
    const side = sideRef.current
    const row = side.querySelector(`[data-hit="${chosen}"]`)
    side.scrollTo({ top: side.scrollTop + row.getBoundingClientRect().top - side.getBoundingClientRect().top - side.clientHeight * 0.3, behavior: glide() })
  }, [chosen, isText])

  function pick(index) {
    setView('list')
    setChosen(index)
  }

  return (
    <div className="match-halves">
      <div className="match-left">
        <Score match={match} className="match-score" />
        <div className="match-blocks" role="group" aria-label="Each block is one thing the job asks for">
          {hits.length
            ? hits.map((hit, i) => (
                <button key={i} type="button" className={i < seen ? `is-${hit.kind}` : 'is-waiting'} disabled={!isDone} aria-label={describe(hit)} onClick={() => pick(i)} />
              ))
            : WAITING.map((i) => <i key={i} className="is-waiting" />)}
        </div>
        <Key hits={hits.slice(0, seen)} />
        <h2 className="match-say" ref={titleRef} tabIndex={-1}>
          {isDone ? summary.title : sayingOf(match.now)}
        </h2>
        <p className="match-why">{isDone && `${summary.why}${isCut ? ` ${CUT}` : ''}`}</p>
        <p className="vh" aria-live="polite">
          {isDone ? `${summary.percent} percent match. ${summary.why}` : 'Reading your job'}
        </p>
        {isDone && (
          <div className="match-do">
            <a className="btn" href={match.mailTo}>
              Email Sarwar
            </a>
            <button type="button" className="btn quiet" onClick={() => onAsk(match.question)}>
              Ask his AI
            </button>
            <button type="button" className="btn quiet" onClick={match.again}>
              New job
            </button>
          </div>
        )}
      </div>
      <div className="match-side">
        {isDone && <Tabs isText={isText} onText={(next) => setView(next ? 'text' : 'list')} />}
        <div className="match-scroll" ref={sideRef} tabIndex={0} role="group" aria-label={isText ? 'Your job post' : 'His experience'}>
          {isText ? (
            <div className="match-text">
              {!isDone && (
                <span className="match-orb" ref={orbRef}>
                  <Orb className="think" size="52px" />
                </span>
              )}
              <JobText match={match} onPick={pick} />
            </div>
          ) : (
            <>
              <Tops match={match} onPick={pick} />
              <Groups hits={hits} chosen={chosen} Mark={Mark} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/** The whole-page job match. `start` is a text to read at once. */
export default function MatchPage({ start, isExample, onClose, onAsk }) {
  const match = useMatch(isExample ? EXAMPLE : start)
  return (
    <section className="match" role="dialog" aria-modal="true" aria-label="Job match">
      <div className="match-in">
        <header className="match-bar">
          <Orb size="44px" className={match.stage === 'read' ? 'think' : ''} />
          <span>Job match</span>
          <button type="button" className="btn quiet" onClick={onClose}>
            Close
          </button>
        </header>
        {match.stage === 'paste' ? <Paste match={match} /> : <Result match={match} onAsk={onAsk} />}
      </div>
    </section>
  )
}
