import { useActiveSection } from '../../hooks/useActiveSection'
import profile from '../../data/profile.json'
import ThemeButton from '../ui/ThemeButton'

const SECTION_IDS = ['cover', 'ledger', 'work', 'projects', 'tools', 'about', 'contact']

const LINKS = [
  { label: 'Ledger', href: '#ledger', covers: ['ledger'] },
  { label: 'Work', href: '#work', covers: ['work', 'projects', 'tools'] },
  { label: 'About', href: '#about', covers: ['about'] },
  { label: 'Contact', href: '#contact', covers: ['contact'] },
]

const ITEM =
  'relative flex min-h-14 w-full items-center justify-center px-1 font-semibold leading-none text-ink lg:min-h-16 lg:px-4'

export default function SiteNav({ theme, onToggleTheme, onAsk }) {
  const active = useActiveSection(SECTION_IDS)

  return (
    <nav
      aria-label="Main"
      className="on-page fixed inset-x-0 bottom-0 z-40 border-t-2 border-ruling bg-sheet pb-[env(safe-area-inset-bottom)] lg:sticky lg:bottom-auto lg:top-0 lg:border-b-2 lg:border-t-0 lg:pb-0"
    >
      <div className="mx-auto flex max-w-7xl items-center lg:pl-20 lg:pr-10">
        <a href="#cover" className="mr-auto hidden min-h-16 items-center text-xl font-bold lg:flex">
          {profile.name}
        </a>
        <ul className="flex w-full lg:w-auto">
          {LINKS.map(({ label, href, covers }) => {
            const isActive = covers.includes(active)
            return (
              <li key={href} className="flex-auto">
                <a href={href} aria-current={isActive ? 'true' : undefined} className={ITEM}>
                  {label}
                  {isActive && <span aria-hidden="true" className="absolute inset-x-2 top-0 h-1 bg-cloth lg:bottom-0 lg:top-auto" />}
                </a>
              </li>
            )
          })}
          <li className="flex-auto">
            <button type="button" onClick={onAsk} aria-haspopup="dialog" className={`${ITEM} text-mark`}>
              Ask
            </button>
          </li>
        </ul>
        <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-cloth ml-3 hidden lg:inline-flex">
          Résumé
        </a>
        <ThemeButton theme={theme} onToggle={onToggleTheme} className="ml-1 hidden lg:flex" />
      </div>
    </nav>
  )
}
