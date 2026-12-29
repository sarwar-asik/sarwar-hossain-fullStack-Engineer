import { buzz } from '../shared/env'

/** A row of choices where one is always on. */
export default function Pair({ options, value, onChange, className = '', label }) {
  return (
    <div className={`pair ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => {
            buzz()
            onChange(option.value)
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
