import { useEffect, useRef } from 'react'
import profile from '../data/profile.json'
import roles from '../data/roles.json'
import Icon from '../shared/Icon'
import Orb from '../shared/Orb'
import Picture from '../shared/Picture'
import { useInstall } from '../shared/install'
import { PORTRAIT, PORTRAIT_SIZES } from '../shared/portrait'
import { useChangeMotion } from '../shared/useChangeMotion'
import { restingPose, useWheel } from '../shared/useWheel'

const GEOMETRY = { shift: '0px', reach: 1.92, unit: 'em', row: 0.8, flick: 5, speed: 6, fade: 0.28, fadeFar: 0.17, inset: 0 }
const RESTING = roles.map((_, i) => restingPose(GEOMETRY, i, roles.length))

export default function Hero({ onAsk, onAskVisible, onMatch, onMatchNear }) {
  const { chosen, wheelProps, rowProps } = useWheel({ count: roles.length, geometry: GEOMETRY })
  const proofRef = useChangeMotion(chosen)
  const { canInstall, install } = useInstall()
  const askRef = useRef(null)
  useEffect(() => onAskVisible(askRef.current), [onAskVisible])

  return (
    <section className="hero">
      <div className="back" />
      <Picture name={PORTRAIT} alt="Sarwar Hossain, arms crossed" className="face" sizes={PORTRAIT_SIZES} eager />
      <header className="head">
        <span>{profile.name}</span>
        <nav aria-label="Main">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.resumeUrl} target="_blank" rel="noopener">
            Résumé
          </a>
          {canInstall && (
            <button type="button" onClick={install}>
              Get the app
            </button>
          )}
        </nav>
      </header>
      <div className="panel">
        <h1>
          <span className="next">Your next</span>
          <span className="wheel" {...wheelProps}>
            {roles.map((role, i) => (
              <button key={role.name} type="button" style={RESTING[i]} {...rowProps(i)}>
                {role.name}
              </button>
            ))}
          </span>
        </h1>
        <p className="proof" aria-live="polite" ref={proofRef}>
          {roles[chosen].say}
        </p>
        <div className="asks">
          <button type="button" className="box" ref={askRef} aria-haspopup="dialog" {...onAsk}>
            <Orb size="50px" />
            <span>Ask my AI anything</span>
            <span className="go">
              <Icon name="up" weight={2.6} />
            </span>
          </button>
          <button type="button" className="btn quiet" aria-haspopup="dialog" onPointerEnter={onMatchNear} onFocus={onMatchNear} onClick={onMatch}>
            Match your job
          </button>
        </div>
      </div>
    </section>
  )
}
