import { useEffect, useRef, useState } from 'react'
import contact from '../data/contact.json'
import profile from '../data/profile.json'
import BrandIcon from '../shared/BrandIcon'
import Orb from '../shared/Orb'
import { SETTLED, animateIn } from '../shared/env'
import { useContact } from '../shared/useContact'

function CopyAddress() {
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
    <>
      <div className="mail-line">
        <button type="button" className="mail" onClick={copy} aria-label={`${profile.email}, copy my email address`}>
          {profile.email}
        </button>
      </div>
      <p className="copied" aria-live="polite">
        {isCopied ? 'Copied.' : 'Tap the address to copy it.'}
      </p>
    </>
  )
}

export default function Contact({ onAsk, onEndVisible }) {
  const { draft, clocks, mailTo, whatsappTo, topics } = useContact()
  const endRef = useRef(null)
  const draftRef = useRef(null)
  const shownDraft = useRef(draft)
  useEffect(() => onEndVisible(endRef.current), [onEndVisible])

  useEffect(() => {
    if (shownDraft.current === draft) return
    shownDraft.current = draft
    animateIn([draftRef.current], [{ transform: 'scale(.94)', transformOrigin: '100% 100%', opacity: 0.2 }, { ...SETTLED, transformOrigin: '100% 100%' }], { duration: 200 })
  }, [draft])

  return (
    <section className="end" ref={endRef}>
      <div className="hello">
        <div>
          <h2 className="big">{contact.title}</h2>
          <div className="stats">
            {contact.stats.map(({ figure, label }) => (
              <div key={label}>
                <b>{figure}</b>
                <span>{label}</span>
              </div>
            ))}
            {clocks?.sharedHours > 0 && (
              <div>
                <b>{clocks.sharedHours} h</b>
                <span>{contact.overlap}</span>
              </div>
            )}
          </div>
        </div>
        <div className="desk">
          <div className="topics" role="group" aria-label="What are you writing about?">
            {topics.map(({ label, isOn, pick }) => (
              <button key={label} type="button" className="topic" aria-pressed={isOn} onClick={pick}>
                {label}
              </button>
            ))}
          </div>
          <div className="draft">
            <p aria-live="polite" ref={draftRef}>
              {draft}
            </p>
          </div>
          <div className="reaches">
            <a className="reach" href={mailTo}>
              <BrandIcon name="Email" size={32} />
              Email
            </a>
            <a className="reach" href={whatsappTo} target="_blank" rel="noopener">
              <BrandIcon name="WhatsApp" size={34} />
              WhatsApp
            </a>
          </div>
          <div className="reaches">
            {profile.social.map(({ name, url }) => (
              <a key={name} className="reach small" href={url} target="_blank" rel="noopener">
                <BrandIcon name={name} size={30} />
                {name}
              </a>
            ))}
          </div>
          <p className="clocks">{clocks?.text}</p>
        </div>
      </div>
      <CopyAddress />
      <button type="button" className="big-orb" aria-haspopup="dialog" aria-label="Ask my AI" {...onAsk}>
        <Orb size="340px" />
      </button>
    </section>
  )
}
