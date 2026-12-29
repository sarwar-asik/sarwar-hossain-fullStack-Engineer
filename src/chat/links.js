import profile from '../data/profile.json' with { type: 'json' }
import projects from '../data/projects.json' with { type: 'json' }

/**
 * An AI can misspell an address and sound sure of it. So it never writes one: it writes a code such as [email],
 * and this list turns the code into the real link. Used by the page and by api/chat.js.
 */
export const LINKS = {
  email: { label: profile.email, url: `mailto:${profile.email}` },
  whatsapp: { label: 'WhatsApp', url: `https://wa.me/${profile.whatsapp.number}` },
  resume: { label: 'Résumé', url: profile.resumeUrl },
  ...Object.fromEntries(profile.social.map(({ name, url }) => [name.toLowerCase(), { label: name === 'X' ? 'X' : name, url }])),
  ...Object.fromEntries(projects.filter((p) => p.links.length).map(({ id, name, links }) => [id, { label: name, url: links[0].url }])),
}

const CODE_OR_ADDRESS = /\[\s*([a-z-]+)\s*\]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/\S+/gi
const UNFINISHED_CODE = /\[\s*[a-z-]*\s*$/i

/** Splits an answer into text and links. Codes and addresses that are not in the list are left out. */
export function partsOf(answer) {
  const text = answer.replace(UNFINISHED_CODE, '')
  const parts = []
  let end = 0
  for (const match of text.matchAll(CODE_OR_ADDRESS)) {
    const [found, code] = match
    const link = code ? LINKS[code.toLowerCase()] : found.includes('://') ? Object.values(LINKS).find(({ url }) => found.startsWith(url)) : LINKS.email
    parts.push({ text: text.slice(end, match.index) })
    if (link) parts.push({ text: link.label, url: link.url })
    end = match.index + found.length
  }
  parts.push({ text: text.slice(end) })
  return parts.filter((part) => part.text)
}

export const plainText = (answer) => partsOf(answer).map((part) => part.text).join('')
