import Picture from './Picture'
import { pocketProjects, usePocket } from './usePocket'

export default function Pocket({ onOpen }) {
  const { handProps, cardProps, pocketProps, title, say } = usePocket(onOpen)
  return (
    <div className="hand" data-own-gesture {...handProps}>
      {pocketProjects.map((project, i) => (
        <button key={project.id} type="button" className="pull" data-project={project.id} aria-label={`Open ${project.name}, ${project.kind}`} {...cardProps(i)}>
          <span className="cname">{project.name}</span>
          {project.shots && <Picture name={project.shots[0].image} sizes="112px" />}
          {project.art && (
            <svg viewBox="0 0 200 200" fill="none" stroke="#000000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={project.art} />
            </svg>
          )}
        </button>
      ))}
      <button type="button" className="pocket" {...pocketProps}>
        <span className="ptitle">{title}</span>
        <span className="psay">{say}</span>
      </button>
    </div>
  )
}
