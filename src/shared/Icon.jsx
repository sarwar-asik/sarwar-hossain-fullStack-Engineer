const PATHS = {
  up: 'M12 19V5M5.5 11.5 12 5l6.5 6.5',
  left: 'M15 4.5 7.5 12l7.5 7.5',
  right: 'm9 4.5 7.5 7.5L9 19.5',
  down: 'm6 9.5 6 6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  next: 'M5 12h14M12.5 5.5 19 12l-6.5 6.5',
  tick: 'M5 12.5 10 17.5 19.5 7',
  swap: 'M4 9h15M15 5l4 4M20 15H5M9 19l-4-4',
  out: 'M7 17 17 7M8.5 7H17v8.5',
}

export default function Icon({ name, size = 22, weight = 2.4 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
