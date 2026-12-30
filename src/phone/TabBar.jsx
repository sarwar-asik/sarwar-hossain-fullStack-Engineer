import Orb from '../shared/Orb'

const TABS = [
  { label: 'Home', shape: <path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1z" /> },
  { label: 'Work', shape: <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" /> },
  {
    label: 'About',
    shape: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6" />
      </>
    ),
  },
  {
    label: 'Photos',
    shape: (
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="3.5" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="m4.5 17.5 5-4 3.5 2.5 3-2.5 4 3.5" />
      </>
    ),
  },
]

export default function TabBar({ tab, onTab, onAsk }) {
  const button = (index) => {
    const { label, shape } = TABS[index]
    return (
      <button type="button" className="tab" aria-pressed={tab === index} onClick={() => onTab(index)}>
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {shape}
        </svg>
        <span>{label}</span>
      </button>
    )
  }
  // The chat button sits in the middle, so the last two tabs are one place further along
  const place = tab < 2 ? tab : tab + 1
  const isElsewhere = tab >= TABS.length // Contact has no tab of its own
  // The AI looks at the open tab, or up at the page when that has none
  const gaze = isElsewhere ? { '--ly': '-30%' } : { '--lx': `${(place - 2) * 45}%` }
  return (
    <nav className="bar" aria-label="Main">
      <div className="pill" style={isElsewhere ? { opacity: 0 } : { transform: `translateX(${place * 100}%)` }} aria-hidden="true" />
      {button(0)}
      {button(1)}
      <button type="button" className="tab ask" aria-haspopup="dialog" {...onAsk}>
        <span className="halo" style={gaze}>
          <Orb size="56px" />
        </span>
        <span>Ask AI</span>
      </button>
      {button(2)}
      {button(3)}
    </nav>
  )
}
