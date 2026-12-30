import proofs from '../data/proofs.json' with { type: 'json' }

/**
 * The AI reads a job and only points: at a few words in it, and at one proof about Sarwar (src/data/proofs.json).
 * Everything the visitor sees comes from those two, and the sum is done here. Used by the page and by api/match.js.
 */
export const MAX_JOB = 8000
export const MIN_JOB = 80
export const MIN_FOUND = 3
const FEW = 45 // under this percentage the page counts what fits instead

// Records that are about many things, so they show the job's own words, and two of them are two things
const WIDE = ['years', 'everyday']

const BY_ID = Object.fromEntries(proofs.map((proof) => [proof.id, proof]))
// "Several" and the like ask for less than he has
const NUMBERS = { couple: 2, few: 3, several: 3, multiple: 3, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, decade: 10, decades: 20, eleven: 11, twelve: 12, fifteen: 15, twenty: 20 }

export function linesOf(text) {
  const lines = text.normalize('NFC').split(/\r\n|\r|\n/).map((line) => line.replace(/\s+/g, ' ').trim())
  return lines.filter((line, i) => line || (i > 0 && lines[i - 1]))
}

const withLatinDigits = (text) => text.replace(/[০-৯]/g, (digit) => digit.charCodeAt(0) - 0x9e6)

/** The same length as the original, so a place found here is the same place there. An AI likes to swap quotes, dashes, spaces and digits for others. */
const tidy = (text) =>
  withLatinDigits(text)
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/\s/g, ' ')
const plain = (text) => tidy(text).replace(/[A-Z]/g, (letter) => letter.toLowerCase())

const isLetter = (char) => Boolean(char) && /[\p{L}\p{M}\p{N}]/u.test(char)

/** Finds whole words, so "Go" is not found in "Google", and leaves out words that are already taken. */
function placeOf(lines, quote, taken) {
  // As written first, so that "Go" is not found in "we go further" when the language comes later
  return search(lines, quote, taken, tidy) ?? search(lines, quote, taken, plain)
}

function search(lines, quote, taken, simplify) {
  const wanted = simplify(quote.normalize('NFC')).replace(/ +/g, ' ').trim()
  if (!wanted) return null
  for (const [line, text] of lines.entries()) {
    const inLine = simplify(text)
    for (let from = inLine.indexOf(wanted); from >= 0; from = inLine.indexOf(wanted, from + 1)) {
      const to = from + wanted.length
      const isCut = (isLetter(wanted[0]) && isLetter(inLine[from - 1])) || (isLetter(wanted.at(-1)) && isLetter(inLine[to]))
      if (!isCut && !taken.some((hit) => hit.line === line && from < hit.to && to > hit.from)) return { line, from, to }
    }
  }
  return null
}

const MONTHS = /\d+\s*(?:months?|মাস)/gi

/** The first number in "5+ years", "3 to 5 years", "three years" or "৩ বছর". Nothing when there is none to read. */
function yearsIn(quote) {
  const text = withLatinDigits(quote)
  const years = text.replace(MONTHS, '')
  const digits = /\d+/.exec(years)
  if (digits) return Number(digits[0])
  const word = years.toLowerCase().match(/[a-z]+/g)?.find((name) => Object.hasOwn(NUMBERS, name))
  if (word) return NUMBERS[word]
  return years === text ? null : 0
}

const ASK = { kind: 'ask', name: 'Ask him', say: 'This site doesn’t mention it, so please ask him.' }

function judgeYears(quote) {
  const years = yearsIn(quote)
  if (years === null) return ASK
  if (years <= 4) return { kind: 'fit', name: quote, say: 'Has worked in software since 2022, and as a senior since 2025.' }
  const say = 'He has more than four years so far, and has been a senior since 2025.'
  return years <= 6 ? { kind: 'close', name: quote, say } : { kind: 'instead', name: '4+ years', say }
}

function judge({ proof: id, instead }, quote) {
  if (id === 'years') return judgeYears(quote)
  const proof = BY_ID[id] ?? (BY_ID[instead]?.fit === 0 ? BY_ID[instead] : undefined)
  if (proof?.fit) return { kind: proof.fit === 1 ? 'fit' : 'close', name: WIDE.includes(id) ? quote : proof.name, say: proof.say }
  if (proof) return { kind: 'instead', name: proof.instead, say: proof.say }
  const other = BY_ID[instead]
  if (other && !WIDE.includes(other.id)) return { kind: 'instead', name: other.name, say: other.say }
  return ASK
}

/** Turns what the AI pointed at into the list on the page, in the order of the text. Words that are not in the text are left out. */
export function findHits(lines, items) {
  const hits = []
  for (const item of items) {
    const place = placeOf(lines, item.quote, hits)
    if (!place) continue
    const quote = lines[place.line].slice(place.from, place.to)
    const verdict = judge(item, quote)
    const isCovered = verdict.kind === 'fit' || (verdict.kind === 'close' && item.proof !== 'years')
    const hit = { ...place, ...verdict, key: `${place.line}-${place.from}`, quote, id: item.proof, isNice: item.nice, isCovered }
    // A job may ask for the same thing twice. It counts once, as a must-have if it is one anywhere. Except the wide ones: two numbers of years are two things.
    const isSame = (other) => (isCovered && !WIDE.includes(hit.id) ? other.id === hit.id : plain(other.quote) === plain(quote))
    const same = hits.find(isSame)
    if (same) same.isNice &&= hit.isNice
    else hits.push(hit)
  }
  return hits.sort((a, b) => a.line - b.line || a.from - b.from)
}

const WORTH = { fit: 1, close: 0.5, instead: 0, ask: 0 }
const weightOf = (hit) => (hit.isNice ? 1 : 2)
const sum = (hits, count) => hits.reduce((total, hit) => total + count(hit), 0)

/** Must-haves count double, close counts half. `seen` is how many of the hits count so far. */
export function percentOf(hits, seen = hits.length) {
  const all = sum(hits, weightOf)
  return all ? Math.round((100 * sum(hits.slice(0, seen), (hit) => weightOf(hit) * WORTH[hit.kind])) / all) : 0
}

export const countOf = (hits, kind) => hits.filter((hit) => hit.kind === kind).length

/** The three strongest proofs. Records marked `top` in proofs.json go first, in the order of the file. */
export function topOf(hits) {
  const rank = (hit) => {
    const index = proofs.findIndex(({ id }) => id === hit.id)
    if (proofs[index].top) return index
    return hit.id === 'everyday' ? proofs.length + 1 : proofs.length
  }
  return hits
    .filter((hit) => hit.kind === 'fit')
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 3)
}

/** The number and the words that go with it. */
export function summarise(hits) {
  const percent = percentOf(hits)
  const covered = hits.filter((hit) => hit.isCovered).length
  const isFew = percent < FEW
  if (isFew) {
    return {
      percent,
      covered,
      isFew,
      title: covered ? `He already does ${covered === 1 ? 'one' : covered} of these.` : 'Let’s talk first.',
      why: `${/^(8|11|18)/.test(percent) ? 'An' : 'A'} ${percent}% match for this role. He’s strongest in AI and backend work.`,
    }
  }
  // Not "strong" when something the job insists on is not there, whatever the number
  const isMissing = hits.some((hit) => !hit.isNice && WORTH[hit.kind] === 0)
  const others = countOf(hits, 'instead')
  const rest = others && covered + others === hits.length ? ', and knows something similar for the rest.' : '.'
  return {
    percent,
    covered,
    isFew,
    title: percent >= 80 && !isMissing ? 'Strong fit.' : percent >= 60 ? 'Good fit.' : 'Plenty in common.',
    why: `He has experience with ${covered} of the ${hits.length} things you asked for${rest}`,
  }
}
