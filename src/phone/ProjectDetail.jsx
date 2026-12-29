import { useEffect, useRef } from 'react'
import projects from '../data/projects.json'
import Icon from '../shared/Icon'
import { Shots, Stairs } from '../shared/ProjectShow'
import { SETTLED, animateIn } from '../shared/env'
import { useSteps } from '../shared/useSteps'
import './project.css'

export default function ProjectDetail({ index, onNext }) {
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const { at, goTo, swipeProps, tapShot } = useSteps(project)
  const ref = useRef(null)
  const shown = useRef(index)

  useEffect(() => {
    if (shown.current === index) return
    shown.current = index
    animateIn(ref.current.children, [{ transform: 'translateX(70px)', opacity: 0 }, SETTLED], { duration: 300 })
  }, [index])

  function onKeyDown(event) {
    if (event.key === 'ArrowRight') goTo(at + 1)
    if (event.key === 'ArrowLeft') goTo(at - 1)
  }

  return (
    <div className="project" ref={ref} onKeyDown={onKeyDown}>
      <h2 className="title">{project.name}</h2>
      {project.shots ? (
        <>
          <Shots project={project} at={at} swipeProps={swipeProps} tapShot={tapShot} />
          <div className="chips step-row" data-own-gesture>
            {project.steps.map((step, i) => (
              <button key={step.title} type="button" className="press" aria-pressed={i === at} onClick={() => goTo(i)}>
                {step.title}
              </button>
            ))}
          </div>
          <p className="step-say" aria-live="polite">
            {project.steps[at].say}
          </p>
        </>
      ) : (
        <Stairs project={project} at={at} goTo={goTo} />
      )}
      {project.links.length > 0 && (
        <div className="links">
          {project.links.map(({ label, url }, i) => (
            <a key={url} className={i ? 'cta press' : 'cta press dark'} href={url} target="_blank" rel="noopener">
              {label}
              {i === 0 && <Icon name="out" size={20} />}
            </a>
          ))}
        </div>
      )}
      <div className="group story">
        <p className="why">{project.why}</p>
        <h3>What I did</h3>
        <p>{project.did}</p>
        <h3>Built with</h3>
        <p>{project.tech.join(', ')}</p>
        {!project.links.length && <p className="private">This one is private, so there’s no link.</p>}
      </div>
      <button type="button" className="press next-project" onClick={onNext}>
        <span>Next, {next.name}</span>
        <Icon name="right" />
      </button>
    </div>
  )
}
