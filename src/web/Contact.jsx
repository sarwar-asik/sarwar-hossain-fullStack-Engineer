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
    <button type="button" className="copy" onClick={copy} title="Copy my email address">
      <span>{profile.email}</span>
      <em aria-live="polite">{isCopied ? 'Copied' : 'Copy'}</em>
    </button>
  )
}

export default function Contact({ onAsk, onAskVisible }) {
  const { draft, clocks, mailTo, whatsappTo, topics } = useContact()
  const draftRef = useRef(null)
  const askRef = useRef(null)
  useEffect(() => onAskVisible(askRef.current), [onAskVisible])
  const shownDraft = useRef(draft)

  useEffect(() => {
    if (shownDraft.current === draft) return
    shownDraft.current = draft
    animateIn([draftRef.current], [{ transform: 'scale(.94)', transformOrigin: '100% 100%', opacity: 0.2 }, { ...SETTLED, transformOrigin: '100% 100%' }], { duration: 200 })
  }, [draft])

  return (
    <section className="end">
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
      <div className="ask-first" ref={askRef}>
        <Orb size="64px" />
        <div>
          <h3>{contact.chat.title}</h3>
          <p>{contact.chat.say}</p>
        </div>
        <button type="button" className="btn" aria-haspopup="dialog" {...onAsk}>
          Ask my AI
        </button>
      </div>
      <footer className="foot">
        <p>
          <b>{profile.name}</b>
          {profile.location}
        </p>
        <CopyAddress />
        <a href={profile.resumeUrl} target="_blank" rel="noopener">
          Résumé
        </a>
      </footer>
    </section>
  )
}
