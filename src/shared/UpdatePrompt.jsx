import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Icon from './Icon'

function UpdatePrompt({ onClose }) {
  const [isLoading, setIsLoading] = useState(false)

  function update() {
    setIsLoading(true)
    location.reload()
  }

  return (
    <div className="update">
      <p>
        <strong>Update available</strong>
        <span>Tap to get the latest.</span>
      </p>
      <button type="button" className="update-go" onClick={update} disabled={isLoading}>
        {isLoading ? 'Updating…' : 'Update'}
      </button>
      <button type="button" className="update-no" onClick={onClose} aria-label="Not now">
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}

let close = () => {}

/** Not part of either layout, so it looks and works the same in both. */
export function showUpdatePrompt() {
  close()
  const place = document.createElement('div')
  place.setAttribute('role', 'status') // in the page before its text, so screen readers announce it
  document.body.append(place)
  const root = createRoot(place)
  close = () => {
    root.unmount()
    place.remove()
    close = () => {}
  }
  root.render(<UpdatePrompt onClose={() => close()} />)
}
