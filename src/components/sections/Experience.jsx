import experience from '../../data/experience.json'
import profile from '../../data/profile.json'

const ROW = 'grid gap-x-12 gap-y-4 border-t border-line py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:py-11'

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="bg-sheet">
      <div className="wrap py-20 lg:py-28">
        <h2 id="experience-heading" className="type-heading">Experience</h2>
        <ol className="mt-10 lg:mt-14">
          {experience.map((job) => (
            <li key={job.id} className={ROW}>
              <div>
                <p className="font-semibold">{job.period}</p>
                <p className="type-small text-ink-soft">{job.place}</p>
              </div>
              <div>
                <h3 className="type-title">{job.title}</h3>
                <p>
                  <a href={job.url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold text-accent">{job.company}</a>
                </p>
                {job.note && <p className="type-small text-ink-soft">{job.note}</p>}
                <ul className="mt-4 max-w-[64ch] list-disc space-y-2 pl-5 marker:text-accent">
                  {job.points.map((text) => <li key={text}>{text}</li>)}
                </ul>
              </div>
            </li>
          ))}
          <li className={ROW}>
            <div>
              <p className="font-semibold">{profile.education.period}</p>
              <p className="type-small text-ink-soft">Alongside work</p>
            </div>
            <div>
              <h3 className="type-title">{profile.education.degree}</h3>
              <p className="mt-2">{profile.education.school}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}
