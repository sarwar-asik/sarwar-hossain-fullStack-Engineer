import knowledge from '../src/data/knowledge.json' with { type: 'json' }
import problems from '../src/data/problems.json' with { type: 'json' }

/**
 * Picks the notes that fit a question, so each request carries a few of them and not all.
 * Groq counts tokens per minute: sending everything would leave room for one question a minute.
 */
const MAX_NOTES = 5
const IN_KEYS = 3
const IN_KEYS_PARTLY = 2
const IN_TEXT = 1
const EARLIER_QUESTION = 0.4
const FAIR_SHARE = 0.35 // of the best note's score
const WHEN_NOTHING_FITS = ['experience', 'strengths', 'website']

const COMMON = new Set(
  `a about an and any are as at be been did do does for from had has have he her him his how i in is it its me most my of on or our sarwar she so
  some tell that the their them they this to us was we were what when which who will with would you your
  ki er ta kon kono ache koren korte korechen uni unar tini tar apni apnar
  কি কী কে এর তার তিনি উনি ওনার উনার আছে করেন করতে করেছেন কোন কোনো এবং আর নিয়ে সারওয়ার`.split(/\s+/),
)

const wordsOf = (text) => (text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}+#]+/gu) ?? []).filter((word) => !COMMON.has(word))

const notes = [
  ...knowledge.map(({ id, keys, text }) => ({ id, text, keys: new Set(wordsOf(keys)), words: new Set(wordsOf(text)) })),
  ...problems.map(({ title, where, problem, action, result }) => {
    const text = `${title} (${where}). ${problem} ${action} ${result}`
    return { id: title, text, keys: new Set(wordsOf(title)), words: new Set(wordsOf(text)) }
  }),
]

/** Matches word endings too, such as "payments" with "payment" and "অভিজ্ঞতার" with "অভিজ্ঞতা". */
function isAlike(a, b) {
  const [short, long] = a.length < b.length ? [a, b] : [b, a]
  return short.length >= 4 && long.length - short.length <= 4 && long.startsWith(short)
}

function fit(word, note) {
  if (note.keys.has(word)) return IN_KEYS
  for (const key of note.keys) if (isAlike(word, key)) return IN_KEYS_PARTLY
  return note.words.has(word) ? IN_TEXT : 0
}

/** A word that only a few notes know says more than a word that many notes share. */
function scoreAll(question) {
  const scores = notes.map(() => 0)
  for (const word of new Set(wordsOf(question))) {
    const fits = notes.map((note) => fit(word, note))
    const known = fits.filter(Boolean).length
    if (known) fits.forEach((value, i) => (scores[i] += value * Math.log(1 + notes.length / known)))
  }
  return scores
}

/** The notes for the last question. The question before it helps with "And where was that?". */
export function findNotes(question, earlier = '') {
  const now = scoreAll(question)
  const before = scoreAll(earlier)
  const ranked = notes.map((note, i) => ({ note, score: now[i] + before[i] * EARLIER_QUESTION })).sort((a, b) => b.score - a.score)
  const best = ranked[0].score
  if (!best) return notes.filter(({ id }) => WHEN_NOTHING_FITS.includes(id))
  return ranked
    .slice(0, MAX_NOTES)
    .filter(({ score }) => score >= best * FAIR_SHARE)
    .map(({ note }) => note)
}
