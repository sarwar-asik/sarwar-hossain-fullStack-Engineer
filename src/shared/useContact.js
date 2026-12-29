import { useEffect, useState } from 'react'
import contact from '../data/contact.json'
import profile from '../data/profile.json'
import { buzz } from './env'

const DHAKA_MINUTES = 6 * 60
const WORKDAY_HOURS = 9
const DAY_MINUTES = 24 * 60

export const mailLink = (subject, body) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${body}\n\n`)}`

const clockIn = (timeZone) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date())

/** Compares the visitor's clock with Dhaka's, taking 9 am to 6 pm as the working day in both places. */
function compareClocks() {
  const difference = Math.abs(DHAKA_MINUTES + new Date().getTimezoneOffset())
  const apart = Math.min(difference, DAY_MINUTES - difference) / 60
  const dhaka = clockIn('Asia/Dhaka')
  return {
    sharedHours: Math.max(0, Math.floor(WORKDAY_HOURS - apart)),
    text: difference === 0 ? `It’s ${dhaka} here in Dhaka, same as your clock.` : `It’s ${dhaka} for me and ${clockIn()} for you.`,
  }
}

/** `clocks` is null until the page runs in the visitor's browser, because only that knows the time zone. */
export function useContact() {
  const [topic, setTopic] = useState(0)
  const [clocks, setClocks] = useState(null)

  useEffect(() => {
    const tick = () => setClocks(compareClocks())
    tick()
    const timer = setInterval(tick, 20_000)
    return () => clearInterval(timer)
  }, [])

  const { subject, draft } = contact.topics[topic]
  return {
    draft,
    clocks,
    mailTo: mailLink(subject, draft),
    whatsappTo: `https://wa.me/${profile.whatsapp.number}?text=${encodeURIComponent(draft)}`,
    topics: contact.topics.map(({ label }, i) => ({
      label,
      isOn: i === topic,
      pick() {
        buzz()
        setTopic(i)
      },
    })),
  }
}
