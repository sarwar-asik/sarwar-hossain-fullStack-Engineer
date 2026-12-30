import experience from '../data/experience.json'
import profile from '../data/profile.json'
import { useCareer } from '../shared/useCareer'
import { useFirstView } from '../shared/useFirstView'

const MOTION = { selector: '.year, .path > div:last-child > *', slide: 50, duration: 280 }

export default function Experience() {
  const { rootRef, stop, when, title, did, where, isNext, choose, play, sliderProps } = useCareer(MOTION)
  const pathRef = useFirstView(play)
  return (
    <section className="sec" ref={rootRef}>
      <h2 className="big">Experience</h2>
      <div className="path" ref={pathRef}>
        <div className="year">{when}</div>
        <div>
          <h3>{title}</h3>
          <p className="did">{did}</p>
          {where && <p className="where">{where}</p>}
          {isNext && (
            <a className="btn" href={`mailto:${profile.email}`}>
              Email me
            </a>
          )}
        </div>
      </div>
      <div className="slider">
        <input className="scrub" {...sliderProps} />
        <div className="stops">
          {experience.map((entry, i) => (
            <button key={entry.when} type="button" className="stop" aria-pressed={i === stop} onClick={() => choose(i)}>
              {entry.when}
            </button>
          ))}
        </div>
      </div>
      <p className="vh" aria-live="polite">{`${when}: ${title}`}</p>
    </section>
  )
}
