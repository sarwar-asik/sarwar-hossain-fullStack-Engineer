import Icon from './Icon'

export default function ThemeButton({ theme, onToggle, className = 'flex' }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${next} theme`}
      className={`size-12 items-center justify-center ${className}`}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} className="size-6" />
    </button>
  )
}
