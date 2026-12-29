import experience from '../../data/experience.json'
import AssistantFigure from '../figures/AssistantFigure'
import SyncFigure from '../figures/SyncFigure'

const FIGURES = { assistant: AssistantFigure, sync: SyncFigure }

const [current, ...earlier] = experience

function JobHeading({ job, id }) {
  return (
    <div>
      <h2 id={id} className="type-heading">{job.company}</h2>
      <dl className="type-small mt-4 space-y-1">
        {job.roles.map((role) => (
          <div key={role.title} className="sm:flex sm:gap-3">
            <dt className="font-bold">{role.title}</dt>
            <dd className="text-ink-soft">{role.period}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Note({ note }) {
  const Figure = FIGURES[note.id]
  return (
    <article className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-20">
      <div className={Figure ? '' : 'lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12'}>
        <h3 className="type-title max-w-[18ch]">{note.title}</h3>
        <div className={`max-w-[60ch] space-y-3 ${Figure ? 'mt-4' : 'mt-4 lg:mt-0'}`}>
          <p className="font-semibold">{note.problem}</p>
          <p>{note.decision}</p>
          <p>{note.outcome}</p>
          <p className="type-small text-ink-soft">Built with {note.tech.join(', ')}.</p>
        </div>
      </div>
      {Figure && <Figure />}
    </article>
  )
}

export default function Work() {
  return (
    <section id="work" aria-labelledby="work-heading" className="binding">
      <div className="bound py-20 lg:py-28">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
          <JobHeading job={current} id="work-heading" />
          <div className="mt-6 max-w-[62ch] space-y-4 lg:mt-2 lg:text-xl">
            {current.summary.map((text) => <p key={text}>{text}</p>)}
            <p>{current.operations}</p>
            <p>
              <a href={current.url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold">Visit starconnect.com</a>
            </p>
          </div>
        </div>

        <div className="mt-20 space-y-20 lg:mt-28 lg:space-y-28">
          {current.notes.map((note) => <Note key={note.id} note={note} />)}
        </div>

        {earlier.map((job) => (
          <div key={job.id} className="mt-24 lg:mt-36 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
            <JobHeading job={job} />
            <div className="mt-6 max-w-[62ch] space-y-4 lg:mt-2">
              {job.summary.map((text) => <p key={text}>{text}</p>)}
              <p>
                <a href={job.url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold">Visit brightfuturesoft.com</a>
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
