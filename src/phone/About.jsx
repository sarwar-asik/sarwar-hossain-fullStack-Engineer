import { useEffect, useState } from 'react'
import profile from '../data/profile.json'
import skills from '../data/skills.json'
import Company from '../shared/Company'
import Icon from '../shared/Icon'
import { Climber, Promoted, RoleText } from '../shared/Role'
import { buzz } from '../shared/env'
import { firms, useCareer } from '../shared/useCareer'
import Pair from './Pair'

const SIDES = [
  { value: 'experience', label: 'Experience' },
  { value: 'skills', label: 'Skills' },
]
const LEADS = { experience: 'Where I have worked, newest first.', skills: 'What I work with. Open one.' }
const { degree, school, period } = profile.education
const NEWEST_FIRST = [...firms].reverse().map((firm) => ({ ...firm, roles: [...firm.roles].reverse() }))

function Career({ isShown }) {
  const { rootRef, step, stepProps, play } = useCareer()
  useEffect(() => {
    if (isShown) play()
  }, [isShown, play])

  return (
    <div className="column" ref={rootRef}>
      <a className="yours press" href={`mailto:${profile.email}`}>
        <span>
          <b>Your team</b>
          <small>Next. Email me.</small>
        </span>
        <Icon name="out" />
      </a>
      {NEWEST_FIRST.map((firm) => (
        <article key={firm.company} className="group firm">
          <Company firm={firm} />
          {firm.roles.map((role) => (
            <button key={role.step} type="button" className="tread" aria-pressed={role.step === step} {...stepProps(role.step)}>
              <span className="when">
                {role.when}
                {role.isPromotion && <Promoted size={15} />}
              </span>
              <RoleText role={role} />
              <span className="climber" aria-hidden="true">
                <Climber />
              </span>
            </button>
          ))}
        </article>
      ))}
      <p className="study">
        {degree}, {school}, {period}
      </p>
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
