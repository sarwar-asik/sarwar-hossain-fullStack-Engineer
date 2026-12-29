import { useEffect, useRef } from 'react'
import projects from '../data/projects.json'
import Icon from '../shared/Icon'
import { Shots, Stairs } from '../shared/ProjectShow'
import { SETTLED, animateIn } from '../shared/env'
import { useSteps } from '../shared/useSteps'
import './project.css'

export default function ProjectPage({ index, isMorphing, onClose, onNext }) {
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const { at, goTo, swipeProps, tapShot } = useSteps(project)
  const pageRef = useRef(null)
  const closeRef = useRef(null)
  const shown = useRef(index)

  useEffect(() => closeRef.current.focus({ preventScroll: true }), [])

  useEffect(() => {
    if (shown.current === index) return
    shown.current = index
    const page = pageRef.current
    page.scrollTop = 0
    closeRef.current.focus({ preventScroll: true })
    animateIn(page.querySelectorAll('.pptext > *'), [{ transform: 'translateX(46px)', opacity: 0 }, SETTLED])
    animateIn(page.querySelectorAll('.ppshow'), [{ transform: 'translateX(120px)', opacity: 0 }, SETTLED], { duration: 380 })
  }, [index])

  function onKeyDown(event) {
    if (event.key === 'Escape') onClose()
    if (event.key === 'ArrowRight') goTo(at + 1)
    if (event.key === 'ArrowLeft') goTo(at - 1)
  }

  return (
    <section data-shows={project.id} className={isMorphing ? 'pp vt' : 'pp'} role="dialog" aria-modal="true" aria-label={project.name} style={{ background: project.tint }} ref={pageRef} onKeyDown={onKeyDown}>
      <div className="ppin">
        <div className="ppbar">
          <button type="button" className="btn" ref={closeRef} onClick={onClose}>
            <Icon name="left" size={26} />
            Projects
          </button>
          <button type="button" className="btn" onClick={onNext} aria-label={`Next project, ${next.name}`}>
            {next.name}
            <Icon name="right" size={26} />
          </button>
        </div>
        <div className="pptext">
          <h2 className="ppname">{project.name}</h2>
          <p className="ppwhy">{project.why}</p>
          <dl>
            <div>
              <dt>What I did</dt>
              <dd>{project.did}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.tech.join(', ')}</dd>
            </div>
          </dl>
          <div className="pplinks">
            {project.links.map(({ label, url }) => (
              <a key={url} className="btn" href={url} target="_blank" rel="noopener">
                {label}
                <Icon name="out" weight={2.6} />
              </a>
            ))}
            {!project.links.length && <p>This one is private, so there’s no link.</p>}
          </div>
        </div>
        <div className="ppshow">
          {project.shots ? (
            <>
              <Shots project={project} at={at} swipeProps={swipeProps} tapShot={tapShot} />
              <div className="steps">
                <div className="step-row">
                  {project.steps.map((step, i) => (
                    <button key={step.title} type="button" className="btn" aria-pressed={i === at} onClick={() => goTo(i)}>
                      {step.title}
                    </button>
                  ))}
                </div>
                <p aria-live="polite">{project.steps[at].say}</p>
              </div>
            </>
          ) : (
            <Stairs project={project} at={at} goTo={goTo} />
          )}
        </div>
      </div>
    </section>
  )
}
