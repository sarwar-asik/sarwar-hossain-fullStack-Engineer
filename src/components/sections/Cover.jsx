import profile from '../../data/profile.json'
import ThemeButton from '../ui/ThemeButton'

/** The paper label on the front of the ledger, sewn on once as the page loads. */
function Label() {
  return (
    <div className="label">
      <svg className="label-stitch" aria-hidden="true">
        <rect className="thread" width="100%" height="100%" />
        <rect className="needle" width="100%" height="100%" pathLength="1" strokeDashoffset="-1" />
      </svg>
      <div className="flex items-stretch gap-4 lg:flex-col-reverse lg:gap-6">
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <h1 className="text-[clamp(1.875rem,8.6vw,2.75rem)] font-bold lg:text-[clamp(3rem,4.4vw,4.25rem)] leading-[0.95] [font-stretch:80%]">
            {profile.name}
          </h1>
          <p className="type-small mt-3 font-medium leading-snug text-[#4b5774] lg:text-xl">
            {profile.role} at {profile.company}
            <br />
            {profile.location}
          </p>
        </div>
        <img
          src={profile.photo}
          alt={`Portrait of ${profile.name}`}
          width="480"
          height="658"
          fetchPriority="high"
          className="h-32 w-25 shrink-0 bg-[#dfe6ea] object-cover object-top sm:h-44 sm:w-34 lg:h-[min(22rem,38dvh)] lg:w-full lg:object-[50%_12%]"
        />
      </div>
    </div>
  )
}

export default function Cover({ theme, onToggleTheme }) {
  return (
    <section id="cover" aria-label="Introduction" className="cloth binding">
      <div className="bound pb-14 lg:grid lg:min-h-[min(100dvh-4rem,54rem)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-16 lg:pb-20 lg:pt-16">
        <div className="flex min-h-14 items-center justify-between lg:hidden">
          <p className="type-small font-medium">{profile.available ? 'Open to new roles' : 'Not looking right now'}</p>
          <ThemeButton theme={theme} onToggle={onToggleTheme} className="-mr-3 flex" />
        </div>

        <div className="max-w-md lg:order-2 lg:max-w-none">
          <Label />
          <p className="type-small mt-4 hidden font-medium lg:block">
            {profile.available ? 'Open to new roles' : 'Not looking right now'}
          </p>
        </div>

        <div className="mt-8 lg:mt-0">
          <p className="type-statement max-w-[11ch]">{profile.statement}</p>
          <p className="mt-5 max-w-[46ch] lg:mt-8 lg:text-xl">{profile.bio}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#ledger" className="btn btn-paper">Try the seat ledger</a>
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-seam">Résumé</a>
          </div>
        </div>
      </div>
    </section>
  )
}
