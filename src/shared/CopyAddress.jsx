import { useEffect, useRef, useState } from 'react'
import profile from '../data/profile.json'

/** My email address as a button that copies it. Opens the mail app where copying is not allowed. */
export default function CopyAddress() {
  const [isCopied, setIsCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setIsCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setIsCopied(false), 2400)
    } catch {
      location.href = `mailto:${profile.email}`
    }
  }

  return (
    <button type="button" className="copy" onClick={copy} title="Copy my email address">
      <span>{profile.email}</span>
      <em aria-live="polite">{isCopied ? 'Copied' : 'Copy'}</em>
    </button>
  )
}
