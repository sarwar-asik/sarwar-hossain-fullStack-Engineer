import { useEffect, useState } from 'react'
import profile from '../../data/profile.json'

const dhakaClock = new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit' })

function DhakaTime() {
  const [time, setTime] = useState(() => dhakaClock.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(dhakaClock.format(new Date())), 10_000)
    return () => clearInterval(id)
  }, [])
  return <time className="tabular">{time}</time>
}

function CopyEmail() {
  const [result, setResult] = useState(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setResult('Copied')
    } catch {
      setResult('Copying is blocked here. Press and hold the address instead.')
    }
  }

  useEffect(() => {
    if (!result) return
    const id = setTimeout(() => setResult(null), 3000)
    return () => clearTimeout(id)
  }, [result])

  return (
    <>
      <button type="button" className="btn btn-seam" onClick={copy}>Copy address</button>
      <span role="status" className="self-center font-medium">{result}</span>
    </>
  )
}

const LINKS = [
  { name: 'WhatsApp', handle: profile.whatsapp.display, url: profile.whatsapp.url },
  ...profile.social,
]

export default function Contact({ onAsk }) {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="cloth binding">
      <div className="bound pb-32 pt-20 lg:pb-20 lg:pt-28">
        <div className="lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 id="contact-heading" className="type-statement max-w-[9ch]">Write to me.</h2>
            <p className="mt-5 max-w-[46ch] lg:text-xl">
              {profile.available && 'I’m open to senior backend and backend AI roles, and always happy to talk through a hard problem. '}
              It’s <DhakaTime /> in Dhaka right now.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="link mt-8 inline-block py-2 text-[clamp(1.5rem,6.6vw,2.5rem)] font-bold leading-tight [font-stretch:85%]"
            >
              {profile.email}
            </a>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-paper">Résumé (PDF)</a>
              <CopyEmail />
            </div>
          </div>

          <div className="mt-12 lg:mt-3">
            <ul className="border-t-2 border-white/60">
              {LINKS.map(({ name, handle, url }) => (
                <li key={name} className="border-b border-white/35">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-4">
                    <span className="font-bold">{name}</span>
                    <span className="link">{handle}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 hidden items-center gap-4 lg:flex">
              <img src="/whatsapp-qr.svg" alt="QR code that opens a WhatsApp chat with Sarwar" width="112" height="112" loading="lazy" className="bg-white" />
              <p className="type-small max-w-[22ch]">Scan with your phone to start a WhatsApp chat.</p>
            </div>
          </div>
        </div>

        <footer className="type-small mt-20 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <p>© {new Date().getFullYear()} {profile.name}. Set in Anek Latin, by the Indian foundry Ek Type.</p>
          <button type="button" className="link min-h-11 font-semibold" onClick={onAsk} aria-haspopup="dialog">
            Ask the site a question
          </button>
        </footer>
      </div>
    </section>
  )
}
