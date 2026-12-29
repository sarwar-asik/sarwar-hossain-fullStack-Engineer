import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import projects from '../data/projects.json'
import Icon from '../shared/Icon'
import ChallengeDetail from './ChallengeDetail'
import ContactDetail from './ContactDetail'
import { projectPart } from './parts'
import { GLIDE_MS, slide } from './slide'
import { usePan } from './usePan'

/** A page that slides in from the right over the tabs. Swipe it to the right to go back. */
export default function Detail({ detail, isOpen, baseRef, backTo, onBack, onNext, onGone }) {
  const pageRef = useRef(null)
  const backRef = useRef(null)
  const project = detail.kind === 'project' ? projects[detail.index] : null

  // `away` is 0 when the page covers the tabs and 1 when it is gone
  const place = useCallback(
    (away, isGliding) => {
      slide(pageRef.current, `translateX(${away * 100}%)`, isGliding)
      slide(baseRef.current, away >= 1 ? 'none' : `translateX(${-26 * (1 - away)}%)`, isGliding)
    },
    [baseRef],
  )

  useLayoutEffect(() => {
    place(1, false)
    pageRef.current.getBoundingClientRect() // settles the starting place, so the glide has somewhere to start
  }, [place])

  useEffect(() => {
    place(isOpen ? 0 : 1, true)
    if (isOpen) {
      backRef.current.focus({ preventScroll: true })
      return
    }
    const timer = setTimeout(onGone, GLIDE_MS)
    return () => clearTimeout(timer)
  }, [isOpen, place, onGone])

  useEffect(() => {
    pageRef.current.scrollTop = 0
  }, [detail])

  const pan = usePan({
    axis: 'x',
    ignore: '[data-own-gesture]',
    onMove: (distance) => place(Math.max(0, distance) / pageRef.current.clientWidth, false),
    onEnd: (distance, speed) => (distance > pageRef.current.clientWidth * 0.35 || speed > 0.45 ? onBack() : place(0, true)),
  })

  const ProjectDetail = projectPart.Component
  return (
    <section
      className="detail"
      ref={pageRef}
      role="dialog"
      aria-modal="true"
      aria-label={project?.name ?? 'Details'}
      inert={!isOpen}
      style={{ background: project?.tint }}
      onKeyDown={(event) => event.key === 'Escape' && onBack()}
      {...pan}
    >
      <button type="button" className="back" ref={backRef} onClick={onBack}>
        <Icon name="left" size={26} />
        {backTo}
      </button>
      {detail.kind === 'challenge' && <ChallengeDetail id={detail.id} />}
      {detail.kind === 'contact' && <ContactDetail />}
      {project && <ProjectDetail index={detail.index} onNext={onNext} />}
    </section>
  )
}
