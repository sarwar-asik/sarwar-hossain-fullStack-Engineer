import problems from '../../data/problems.json'
import AssistantFigure from '../figures/AssistantFigure'
import FakeLinksFigure from '../figures/FakeLinksFigure'
import OfflineFigure from '../figures/OfflineFigure'
import SyncFigure from '../figures/SyncFigure'

const FIGURES = { offline: OfflineFigure, 'fake-links': FakeLinksFigure, assistant: AssistantFigure, sync: SyncFigure }

const illustrated = problems.filter(({ id }) => FIGURES[id])
const brief = problems.filter(({ id }) => !FIGURES[id])

function Story({ problem, action, result }) {
  return (
    <dl className="mt-5 max-w-[58ch] space-y-4">
      <div>
        <dt className="font-semibold text-accent">The problem</dt>
        <dd>{problem}</dd>
      </div>
      <div>
        <dt className="font-semibold text-accent">What I did</dt>
        <dd>{action}</dd>
      </div>
      <div>
        <dt className="font-semibold text-accent">What changed</dt>
        <dd className="font-semibold">{result}</dd>
      </div>
    </dl>
  )
}

function Details({ item }) {
  return (
    <>
      <h3 className="type-title max-w-[22ch]">{item.title}</h3>
      <p className="type-small mt-2 text-ink-soft">{item.where}</p>
      <Story {...item} />
      <p className="type-small mt-5 text-ink-soft">Tools: {item.tech.join(', ')}</p>
      {item.link && (
        <a href={item.link.url} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-flex min-h-11 items-center font-semibold text-accent">
          {item.link.label}
        </a>
      )}
    </>
  )
}

export default function Problems() {
  return (
    <section id="problems" aria-labelledby="problems-heading" className="wrap py-20 lg:py-28">
      <h2 id="problems-heading" className="type-heading">Problems I’ve solved</h2>
      <p className="mt-4 max-w-[52ch] lg:text-xl">Written so you can follow them without a technical background.</p>

      <div className="mt-14 space-y-20 lg:mt-20 lg:space-y-28">
        {illustrated.map((item) => {
          const Figure = FIGURES[item.id]
          return (
            <article key={item.id} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-center lg:gap-20">
              <div><Details item={item} /></div>
              <Figure />
            </article>
          )
        })}
      </div>

      <div className="mt-20 grid gap-14 border-t border-line pt-14 lg:mt-28 lg:grid-cols-3 lg:gap-12 lg:pt-16">
        {brief.map((item) => <article key={item.id}><Details item={item} /></article>)}
      </div>
    </section>
  )
}
