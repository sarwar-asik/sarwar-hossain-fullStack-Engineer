import skills from '../../data/skills.json'

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' })

export default function Tools() {
  return (
    <section id="tools" aria-labelledby="tools-heading" className="binding bg-sheet">
      <div className="bound py-20 lg:py-28">
        <h2 id="tools-heading" className="type-heading">What I reach for</h2>
        <dl className="mt-10 lg:columns-2 lg:gap-20">
          {skills.map(({ category, items }) => (
            <div key={category} className="mb-6 break-inside-avoid lg:mb-8">
              <dt className="text-ink-soft">{category}</dt>
              <dd className="text-2xl font-semibold leading-tight [font-stretch:88%] lg:text-3xl">{listFormat.format(items)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
