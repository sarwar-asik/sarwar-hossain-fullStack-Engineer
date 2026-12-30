import { useEffect, useRef, useState } from 'react'
import demos from '../data/demos.json'
import projects from '../data/projects.json'
import Orb from '../shared/Orb'
import Picture from '../shared/Picture'
import Pocket from '../shared/Pocket'
import { SETTLED, animateIn } from '../shared/env'
import Pair from './Pair'

const SIDES = [
  { value: 'challenges', label: 'Challenges' },
  { value: 'projects', label: 'Projects' },
]
const LEADS = { challenges: 'Challenges I solved. Try one.', projects: 'Things I built. Open one.' }
const [starconnect, doob] = projects

function Challenge({ demo, isDark, onOpen, children }) {
  return (
    <button type="button" className={`group press challenge ${isDark ? 'dark' : ''}`} onClick={onOpen}>
      <span className="challenge-top">
        {children}
        <em>Try</em>
      </span>
      <span>
        <b>{demo.short}</b>
        <small>{demo.how}</small>
      </span>
    </button>
  )
}

function Tile({ project, onOpen, children }) {
  return (
    <button type="button" className="tile press" style={{ background: project.tint }} onClick={onOpen}>
      <span className="tt">
        {project.name}
        <small>{project.line}</small>
      </span>
      {children}
    </button>
  )
}

export default function Work({ isShown, onChallenge, onProject }) {
  const [side, setSide] = useState('challenges')
  const ref = useRef(null)
  const isProjects = side === 'projects'

  // The cards jump up out of the pocket each time it comes into view
  useEffect(() => {
    if (isShown && isProjects) {
      animateIn(ref.current.querySelectorAll('.pull'), [{ translate: '0 120px' }, { translate: '0 0' }], { duration: 360, easing: 'cubic-bezier(.3,1.4,.5,1)' })
    }
  }, [isShown, isProjects])
  useEffect(() => {
    if (isProjects) animateIn(ref.current.querySelectorAll('.tile'), [{ transform: 'scale(.94)', opacity: 0 }, SETTLED], { duration: 240 })
  }, [isProjects])

  return (
    <>
      <h2 className="title">Work</h2>
      <p className="lead">{LEADS[side]}</p>
      <Pair options={SIDES} value={side} onChange={setSide} />
      <div className="column" ref={ref}>
        {isProjects ? (
          <>
            <div className="tiles">
              <Tile project={starconnect} onOpen={() => onProject(0)}>
                <Picture name="starconnect-meet" className="mob" sizes="133px" />
              </Tile>
              <Tile project={doob} onOpen={() => onProject(1)}>
                <Picture name="doob-dashboard" className="dash" sizes="290px" />
                <Picture name="doob-item" className="item" sizes="98px" />
              </Tile>
            </div>
            <Pocket onOpen={onProject} />
          </>
        ) : (
          <>
            <Challenge demo={demos.speed} isDark onOpen={() => onChallenge('speed')}>
              <span className="mini-bars" aria-hidden="true">
                <i />
                <i />
              </span>
            </Challenge>
            <Challenge demo={demos.offline} onOpen={() => onChallenge('offline')}>
              <span className="mini-switch" aria-hidden="true">
                <i />
              </span>
            </Challenge>
            <Challenge demo={demos.invented} onOpen={() => onChallenge('invented')}>
              <Orb size="48px" />
            </Challenge>
          </>
        )}
      </div>
    </>
  )
}
