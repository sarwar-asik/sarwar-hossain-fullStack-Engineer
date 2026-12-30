import { useEffect, useRef, useState } from 'react'
import skills from '../data/skills.json'
import { SETTLED, animateIn } from '../shared/env'

export default function Skills() {
  const [chosen, setChosen] = useState(0)
  const cardRef = useRef(null)
  const shown = useRef(0)

  useEffect(() => {
    if (shown.current === chosen) return
    shown.current = chosen
    animateIn(cardRef.current.children, [{ transform: 'translateY(12px)', opacity: 0 }, SETTLED], { duration: 220 })
  }, [chosen])

  return (
    <section className="sec band">
      <h2 className="big">Skills</h2>
      <p className="lead">What I work with. Pick one to see the tools.</p>
      <div className="skills">
        <div>
          {skills.map((skill, i) => (
            <div key={skill.name}>
              <button type="button" className="skill" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
                {skill.name}
              </button>
              {i === chosen && (
                <div className="inl">
                  <p>{skill.say}</p>
                  <p>{skill.items.join(', ')}</p>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="card" aria-live="polite" ref={cardRef}>
          <p>{skills[chosen].say}</p>
          {skills[chosen].items.map((item) => (
            <div key={item}>{item}</div>
          ))}
        </div>
      </div>
    </section>
  )
}
