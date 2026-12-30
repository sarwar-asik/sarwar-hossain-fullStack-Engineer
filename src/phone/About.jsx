import { useEffect, useState } from 'react'
import experience from '../data/experience.json'
import profile from '../data/profile.json'
import skills from '../data/skills.json'
import Icon from '../shared/Icon'
import { buzz } from '../shared/env'
import { useCareer } from '../shared/useCareer'
import Pair from './Pair'

const SIDES = [
  { value: 'experience', label: 'Experience' },
  { value: 'skills', label: 'Skills' },
]
const LEADS = { experience: 'Where I have worked, year by year.', skills: 'What I work with. Open one.' }
const MOTION = { selector: '.career > *', slide: 44, duration: 240 }

function Career({ isShown }) {
  const { rootRef, stop, when, title, did, where, isNext, choose, play, sliderProps } = useCareer(MOTION)
  useEffect(() => {
    if (isShown) play()
  }, [isShown, play])

  return (
    <div className="column" ref={rootRef}>
      <div className="group career">
        <div className="year">{when}</div>
        <h3>{title}</h3>
        <p className="did">{did}</p>
        {where && <p className="where">{where}</p>}
        {isNext && (
          <a className="cta press dark" href={`mailto:${profile.email}`}>
            Email me
          </a>
        )}
      </div>
      <div className="group slider" data-own-gesture>
        <input className="scrub" {...sliderProps} />
        <div className="stops">
          {experience.map((entry, i) => (
            <button key={entry.when} type="button" aria-pressed={i === stop} onClick={() => choose(i)}>
              {entry.when}
            </button>
          ))}
        </div>
      </div>
      <p className="vh" aria-live="polite">{`${when}: ${title}`}</p>
    </div>
  )
}

function Skills() {
  const [open, setOpen] = useState(0)
  return (
    <div className="group skills">
      {skills.map((skill, i) => (
        <div key={skill.name}>
          <button
            type="button"
            aria-expanded={i === open}
            onClick={() => {
              buzz()
              setOpen(i === open ? -1 : i)
            }}
          >
            {skill.name}
            <span className="turn-icon">
              <Icon name="down" />
            </span>
          </button>
          <div className={i === open ? 'fold is-open' : 'fold'}>
            <div>
              <p>{skill.say}</p>
              <p>{skill.items.join(', ')}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function About({ isShown }) {
  const [side, setSide] = useState('experience')
  return (
    <>
      <h2 className="title">About</h2>
      <p className="lead">{LEADS[side]}</p>
      <Pair options={SIDES} value={side} onChange={setSide} />
      {side === 'experience' ? <Career isShown={isShown} /> : <Skills />}
    </>
  )
}
