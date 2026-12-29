import projects from '../../data/projects.json'

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="wrap py-20 lg:py-28">
      <h2 id="projects-heading" className="type-heading">Projects</h2>
      <ul className="mt-10 lg:mt-14">
        {projects.map((p) => (
          <li key={p.id} className="grid gap-x-12 gap-y-3 border-t border-line py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,0.5fr)]">
            <div>
              <h3 className="type-title">{p.title}</h3>
              <p className="type-small mt-1 text-ink-soft">{p.kind}</p>
            </div>
            <div className="max-w-[60ch] space-y-2">
              <p>{p.description}</p>
              {p.role && <p>{p.role}</p>}
              <p className="type-small text-ink-soft">{p.tech.join(', ')}</p>
            </div>
            <div className="lg:text-right">
              {p.link && (
                <a href={p.link.url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold text-accent">
                  {p.link.label}<span className="sr-only">: {p.title}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
