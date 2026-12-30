import { useEffect, useRef } from 'react'
import contact from '../data/contact.json'
import profile from '../data/profile.json'
import BrandIcon from '../shared/BrandIcon'
import CopyAddress from '../shared/CopyAddress'
import HeavyTitle from '../shared/HeavyTitle'
import Icon from '../shared/Icon'
import { SETTLED, animateIn } from '../shared/env'
import { useInstall } from '../shared/install'
import { useContact } from '../shared/useContact'

/** The last section of the page. */
export default function Contact() {
  const { draft, clocks, mailTo, whatsappTo, topics } = useContact()
  const { canInstall, isByHand, install } = useInstall()
  const draftRef = useRef(null)
  const shown = useRef(draft)
  useEffect(() => {
    if (shown.current === draft) return
    shown.current = draft
    animateIn([draftRef.current], [{ transform: 'scale(.94)', opacity: 0.2 }, SETTLED], { duration: 200 })
  }, [draft])

  return (
    <>
      <HeavyTitle className="title" text={contact.title} />
      <div className="stats">
        {contact.stats.map(({ figure, label }) => (
          <p key={label}>
            <b>{figure}</b>
            {label}
          </p>
        ))}
        {clocks?.sharedHours > 0 && (
          <p>
            <b>{clocks.sharedHours} h</b>
            {contact.overlap}
          </p>
        )}
      </div>
      <div className="group write">
        <h3 id="write-topic">{contact.ask}</h3>
        <div className="pair topics" role="group" aria-labelledby="write-topic">
          {topics.map(({ label, isOn, pick }) => (
            <button key={label} type="button" aria-pressed={isOn} onClick={pick}>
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
          <a className="cta press" href={mailTo}>
            <BrandIcon name="Email" size={22} />
            Email
          </a>
          <a className="cta press" href={whatsappTo} target="_blank" rel="noopener">
            <BrandIcon name="WhatsApp" size={22} />
            WhatsApp
          </a>
        </div>
      </div>
      <div className="profiles">
        {profile.social.map(({ name, url }) => (
          <a key={name} className="press" href={url} target="_blank" rel="noopener">
            <BrandIcon name={name} size={24} />
            {name}
          </a>
        ))}
      </div>
      <div className="group rows">
        <CopyAddress />
        <a href={profile.resumeUrl} target="_blank" rel="noopener">
          <b>Résumé</b>
          <Icon name="right" size={16} />
        </a>
        {canInstall && (
          <button type="button" onClick={install}>
            <b>Get the app</b>
            <span>Full screen, works offline</span>
          </button>
        )}
        {!canInstall && isByHand && (
          <p>
            <b>Get the app</b>
            <span>Share, then Add to Home Screen</span>
          </p>
        )}
      </div>
      <p className="how">{clocks?.text}</p>
    </>
  )
}
