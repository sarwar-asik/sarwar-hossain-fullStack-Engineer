import Picture from './Picture'

/** Pictures of the product, one per step, with the current one in the middle. */
export function Shots({ project, at, swipeProps, tapShot }) {
  const isWide = project.layout === 'wide'
  return (
    <div className={isWide ? 'show flat' : 'show'} data-own-gesture {...swipeProps}>
      {project.shots.map((shot, i) => {
        const away = i - at
        const shift = isWide ? `${away * 90}cqw` : `${away} * var(--mobgap)`
        return (
          <Picture
            key={shot.image}
            name={shot.image}
            alt={shot.alt}
            sizes={isWide ? '(max-width: 719.98px) 96vw, 56vw' : '268px'}
            className={isWide ? 'scr web' : 'scr mob'}
            onClick={() => tapShot(i)}
            style={{
              width: isWide ? `${shot.width}%` : 'var(--mob)',
              transform: `translate(-50%, -50%) translateX(calc(${shift})) scale(${away ? 0.84 : 1})`,
              zIndex: 9 - Math.abs(away),
            }}
          />
        )
      })}
    </div>
  )
}

/** For projects without pictures: the steps as stairs, with the current one unfolded. */
export function Stairs({ project, at, goTo }) {
  const last = project.steps.length - 1
  return (
    <div className="stairs">
      {project.steps.map((step, i) => (
        <button key={step.title} type="button" className="stair" aria-pressed={i === at} onClick={() => goTo(i)} style={{ marginLeft: `calc(${i / last} * var(--st))` }}>
          <b>{step.title}</b>
          <i>
            <span>{step.say}</span>
          </i>
        </button>
      ))}
    </div>
  )
}
