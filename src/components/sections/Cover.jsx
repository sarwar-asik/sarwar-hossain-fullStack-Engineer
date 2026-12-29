import profile from '../../data/profile.json'
import ThemeButton from '../ui/ThemeButton'

export default function Cover({ theme, onToggleTheme }) {
  return (
    <section id="cover" aria-label="Introduction" className="bg-wall lg:grid lg:min-h-[min(100dvh-4rem,52rem)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="relative lg:order-2">
        <img
          src={profile.photo}
          alt={`Portrait of ${profile.name}`}
          width="864"
          height="1184"
          fetchPriority="high"
          className="h-[min(36svh,24rem)] w-full object-cover object-[50%_12%] md:h-[52svh] lg:absolute lg:inset-0 lg:h-full lg:object-[50%_20%]"
        />
        {/* The photo is light in both themes, so the icon on it is always dark */}
        <ThemeButton theme={theme} onToggle={onToggleTheme} className="absolute right-2 top-2 flex text-[#12233f] lg:hidden" />
      </div>

      <div className="wrap-start flex flex-col justify-center pb-14 pt-6 lg:py-16">
        <h1 className="type-name">{profile.name}</h1>
        <p className="mt-2 text-xl font-medium text-accent lg:mt-3 lg:text-2xl">{profile.role}</p>
        <p className="type-lead mt-4 max-w-[24ch] lg:mt-9">{profile.statement}</p>
        <p className="mt-4 max-w-[52ch] text-ink-soft lg:mt-5">{profile.bio}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#problems" className="btn btn-brand">See problems I’ve solved</a>
          <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ink">Résumé</a>
        </div>
        <p className="type-small mt-6 text-ink-soft">
          {profile.location}. {profile.available ? 'Open to new roles.' : 'Not looking right now.'}
        </p>
      </div>
    </section>
  )
}
