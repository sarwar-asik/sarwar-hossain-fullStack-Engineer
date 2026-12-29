import skills from '../../data/skills.json'

export default function Tools() {
  return (
    <section id="tools" aria-labelledby="tools-heading" className="bg-sheet">
      <div className="wrap py-20 lg:py-28">
        <h2 id="tools-heading" className="type-heading">Skills</h2>
        <dl className="mt-10 grid gap-x-16 lg:mt-14 lg:grid-cols-2">
          {skills.map(({ category, items }) => (
            <div key={category} className="border-t border-line py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] sm:gap-6">
              <dt className="text-ink-soft">{category}</dt>
              <dd className="font-semibold">{items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
