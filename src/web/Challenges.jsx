import { useEffect, useRef, useState } from 'react'
import demos from '../data/demos.json'
import { SETTLED, animateIn, isCalm } from '../shared/env'
import { useRace } from '../shared/useDemos'
import { useFirstView } from './useFirstView'

const { speed, offline, invented } = demos
const RISE = [{ transform: 'translateY(9px)', opacity: 0 }, SETTLED]

function Speed() {
  const { bars, race } = useRace()
  const ref = useFirstView(() => !isCalm() && race())
  return (
    <div className="row" ref={ref}>
      <h3>{speed.title}</h3>
      <div className="bars">
        {bars.map((bar) => (
          <div key={bar.name}>
            <div className="bar-label">
              <span>{bar.name}</span>
              <span>{bar.label}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={bar.style} />
            </div>
          </div>
        ))}
        <div>
          <button type="button" className="btn" onClick={race}>
            Send a request
          </button>
        </div>
      </div>
    </div>
  )
}

/** Runs the entrance whenever `value` changes, but not on the first render. */
function useChangeMotion(value, selector) {
  const ref = useRef(null)
  const shown = useRef(value)
  useEffect(() => {
    if (shown.current === value) return
    shown.current = value
    animateIn(ref.current.querySelectorAll(selector), RISE, { duration: 200 })
  }, [value, selector])
  return ref
}

function Offline() {
  const [isOnline, setIsOnline] = useState(true)
  const ref = useChangeMotion(isOnline, '.saved')
  return (
    <div className="row" ref={ref}>
      <h3>{offline.title}</h3>
      <div>
        <button type="button" className="switch" role="switch" aria-checked={isOnline} onClick={() => setIsOnline(!isOnline)}>
          <span>Internet</span>
          <span className="track">
            <span className="knob" />
          </span>
        </button>
        <div className="pages">
          {offline.pages.map((page) => (
            <div key={page}>
              <span>{page}</span>
              <span className="saved">{isOnline ? 'Live' : 'Saved copy'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Invented() {
  const [pick, setPick] = useState('idle')
  const ref = useChangeMotion(pick, '.answer')
  const button = (value, label) => (
    <button type="button" className={pick === value ? 'btn' : 'btn quiet'} aria-pressed={pick === value} onClick={() => setPick(value)}>
      {label}
    </button>
  )
  return (
    <div className="row" ref={ref}>
      <h3>{invented.title}</h3>
      <div>
        <div className="picks">
          {button('real', 'A real expert')}
          {button('fake', 'An invented one')}
        </div>
        <p className="answer" aria-live="polite">
          {invented[pick]}
        </p>
      </div>
    </div>
  )
}

export default function Challenges() {
  return (
    <section className="sec" id="challenges">
      <h2 className="big">Challenges I solved</h2>
      <div className="tri">
        <Speed />
        <Offline />
        <Invented />
      </div>
    </section>
  )
}
