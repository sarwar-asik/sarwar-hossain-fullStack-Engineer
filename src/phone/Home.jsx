import profile from '../data/profile.json'
import roles from '../data/roles.json'
import Picture from '../shared/Picture'
import { buzz } from '../shared/env'
import { useInstall } from '../shared/install'
import { PORTRAIT, PORTRAIT_SIZES } from '../shared/portrait'
import { matchPart } from './parts'
import { useChangeMotion } from '../shared/useChangeMotion'
import { restingPose, useWheel } from '../shared/useWheel'

const GEOMETRY = { shift: '-50%', reach: 86, unit: 'px', row: 42, flick: 6, speed: 8, fade: 0.32, fadeFar: 0.2, inset: 24, drag: 'x' }
const RESTING = roles.map((_, i) => restingPose(GEOMETRY, i, roles.length))

export default function Home({ onHello, onMatch }) {
  const { chosen, wheelProps, rowProps } = useWheel({ count: roles.length, geometry: GEOMETRY, onTick: buzz })
  const proofRef = useChangeMotion(chosen)
  const { canInstall, install } = useInstall()
  return (
    <div className="home-fit">
      <div className="stand">
        <Picture name={PORTRAIT} alt="Sarwar Hossain, arms crossed" className="me" sizes={PORTRAIT_SIZES} eager />
        <div className="name">
          <h1 className="title">{profile.name}</h1>
          {profile.available && <p>Open to new roles</p>}
          {canInstall && (
            <button type="button" className="get press" onClick={install}>
              Get the app
            </button>
          )}
        </div>
      </div>
      <div className="hire">
        <div className="next">Your next</div>
        <div className="reel-frame">
          <div className="wheel" role="group" aria-label="Your next" {...wheelProps}>
            {roles.map((role, i) => (
              <button key={role.name} type="button" style={RESTING[i]} {...rowProps(i)}>
                {role.name}
              </button>
            ))}
          </div>
        </div>
        <p className="proof" aria-live="polite" ref={proofRef}>
          {roles[chosen].say}
        </p>
        <button type="button" className="cta press dark" aria-haspopup="dialog" onPointerDown={matchPart.warm} onClick={onMatch}>
          Match your job
        </button>
        <div className="buttons">
          <a className="cta press" href={profile.resumeUrl} target="_blank" rel="noopener">
            Résumé
          </a>
          <button type="button" className="cta press" onClick={onHello}>
            Say hello
          </button>
        </div>
      </div>
    </div>
  )
}
