import { useEffect, useRef } from 'react'
import contact from '../data/contact.json'
import profile from '../data/profile.json'
import BrandIcon from '../shared/BrandIcon'
import Icon from '../shared/Icon'
import { SETTLED, animateIn } from '../shared/env'
import { useContact } from '../shared/useContact'

/** The last section of the page. */
export default function Contact() {
  const { draft, clocks, mailTo, whatsappTo, topics } = useContact()
  const draftRef = useRef(null)
  const shown = useRef(draft)
  useEffect(() => {
    if (shown.current === draft) return
    shown.current = draft
    animateIn([draftRef.current], [{ transform: 'scale(.94)', opacity: 0.2 }, SETTLED], { duration: 200 })
  }, [draft])

  return (
    <>
      <h2 className="title">{contact.title}</h2>
      <div className="pair topics" role="group" aria-label="What are you writing about?">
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
          <BrandIcon name="Email" size={28} />
          Email
        </a>
        <a className="cta press" href={whatsappTo} target="_blank" rel="noopener">
          <BrandIcon name="WhatsApp" size={30} />
          WhatsApp
        </a>
      </div>
      <div className="group profiles">
        {profile.social.map(({ name, handle, url }) => (
          <a key={name} href={url} target="_blank" rel="noopener">
            <BrandIcon name={name} size={36} />
            <span>
              <b>{name}</b>
              {handle}
            </span>
            <Icon name="right" size={20} />
          </a>
        ))}
      </div>
      {clocks && (
        <p className="how">
          {clocks.text}
          {clocks.sharedHours > 0 && ` We share ${clocks.sharedHours} h of the working day.`}
        </p>
      )}
    </>
  )
}
