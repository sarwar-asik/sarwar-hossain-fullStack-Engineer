const RESULTS = [
  { label: 'Before', searches: 200, dots: 100 },
  { label: 'After', searches: 0, dots: 0 },
]

/** Each filled dot is two database searches, so the two states can be compared at a glance. */
export default function FakeLinksFigure() {
  return (
    <figure className="panel">
      <p className="font-semibold">Database searches caused by 200 fake links</p>
      <div className="mt-6 grid grid-cols-2 gap-6">
        {RESULTS.map(({ label, searches, dots }) => (
          <div key={label}>
            <p className="type-small text-ink-soft">{label}</p>
            <p className="tabular text-5xl font-semibold leading-none">{searches}</p>
            <div className="mt-4 grid grid-cols-10 gap-1" aria-hidden="true">
              {Array.from({ length: 100 }, (_, i) => (
                <span key={i} className={`aspect-square rounded-full ${i < dots ? 'bg-accent' : 'bg-line'}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="type-small mt-5 text-ink-soft">Measured on a test machine, December 2026.</figcaption>
    </figure>
  )
}
