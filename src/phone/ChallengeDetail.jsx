import { useEffect, useRef, useState } from 'react'
import demos from '../data/demos.json'
import Orb from '../shared/Orb'
import { SETTLED, animateIn, buzz, isCalm } from '../shared/env'
import { useRace } from '../shared/useDemos'
import Pair from './Pair'

const RISE = [{ transform: 'translateY(14px)', opacity: 0 }, SETTLED]
const PICKS = [
  { value: 'realShort', label: 'A real expert' },
  { value: 'fake', label: 'An invented one' },
]

function Speed() {
  const { bars, race } = useRace()
  useEffect(() => {
    if (isCalm()) return
    const timer = setTimeout(race, 420) // once the page has slid in
    return () => clearTimeout(timer)
  }, [race])
  return (
    <div className="group speed">
      {bars.map((bar) => (
        <div key={bar.name} className="bar-row">
          <div className="bar-label">
            <span>{bar.name}</span>
            <b>{bar.label}</b>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={bar.style} />
          </div>
        </div>
      ))}
      <button type="button" className="cta press dark" onClick={race}>
        Send a request
      </button>
    </div>
  )
}

function Offline() {
  const [isOnline, setIsOnline] = useState(true)
  const listRef = useRef(null)
  function flip() {
    buzz()
    setIsOnline(!isOnline)
    animateIn(listRef.current.querySelectorAll('.saved'), RISE, { duration: 200 })
  }
  return (
    <div>
      <div className="group switch-row">
        <button type="button" className="switch" role="switch" aria-checked={isOnline} onClick={flip}>
          <span>Internet</span>
          <span className="track">
            <span className="knob" />
          </span>
        </button>
      </div>
      <div className="group pages" ref={listRef}>
        {demos.offline.pages.map((page) => (
          <div key={page}>
            <span>{page}</span>
            <span className="saved">{isOnline ? 'Live' : 'Saved copy'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Invented() {
  const [pick, setPick] = useState('realShort')
  const replyRef = useRef(null)
  function choose(value) {
    setPick(value)
    animateIn([replyRef.current], RISE, { duration: 220 })
  }
  return (
    <div>
      <Pair className="picks" options={PICKS} value={pick} onChange={choose} />
      <div className="group reply">
        <Orb size="46px" />
        <p aria-live="polite" ref={replyRef}>
          {demos.invented[pick]}
        </p>
      </div>
    </div>
  )
}

const DEMOS = { speed: Speed, offline: Offline, invented: Invented }

export default function ChallengeDetail({ id }) {
  const Demo = DEMOS[id]
  return (
    <>
      <h2 className="title">{demos[id].short}</h2>
      <Demo />
      <p className="how">{demos[id].how}</p>
    </>
  )
}
