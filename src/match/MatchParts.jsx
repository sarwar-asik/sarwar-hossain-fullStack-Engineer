import { mailLink } from '../shared/useContact'
import { explainMatch, isForMail } from './problems'
import { MAX_JOB, countOf } from './score'

/** The four verdicts, in the words of someone who does not build software: a word for the count, and a title for the list. */
const KINDS = [
  { kind: 'fit', word: 'match', title: 'Matches' },
  { kind: 'close', word: 'partly', title: 'Partly matches' },
  { kind: 'instead', word: 'similar', title: 'Knows something similar' },
  { kind: 'ask', word: 'to ask', title: 'Ask him about these' },
]

/** The big number. When only a few things fit, it counts them instead of giving a percentage. */
export function Score({ match, className }) {
  const { percent, summary, hits, seen } = match
  const { isFew } = summary
  const isCounting = isFew && hits.length > 0
  const covered = hits.slice(0, seen).filter((hit) => hit.isCovered).length
  const size = !isCounting && percent === 100 ? ' is-full' : ''
  return (
    <div className={`${className}${size}`} aria-hidden="true">
      <span>{isCounting ? covered : percent}</span>
      <span className={isCounting ? 'unit of' : 'unit'}>{isCounting ? `of ${hits.length}` : '%'}</span>
    </div>
  )
}

export function Key({ hits }) {
  return (
    <div className="match-key">
      {KINDS.map(({ kind, word }) => {
        const count = countOf(hits, kind)
        return (
          (kind === 'fit' || count > 0) && (
            <span key={kind}>
              <i className={`is-${kind}`} />
              {count} {word}
            </span>
          )
        )
      })}
    </div>
  )
}

export function Tabs({ isText, onText }) {
  return (
    <div className="match-tabs">
      <button type="button" aria-pressed={!isText} onClick={() => onText(false)}>
        His experience
      </button>
      <button type="button" aria-pressed={isText} onClick={() => onText(true)}>
        Your job post
      </button>
    </div>
  )
}

/** The three strongest proofs: what was asked for, and what he did with it. */
export function Tops({ match, onPick }) {
  const { tops, hits } = match
  return (
    tops.length > 0 && (
      <div className="match-tops">
        {tops.map((top) => (
          <button key={top.key} type="button" onClick={() => onPick(hits.findIndex(({ key }) => key === top.key))}>
            <span>{top.name}</span>
            <b>{top.say}</b>
          </button>
        ))}
      </div>
    )
  )
}

/** Everything the job asks for, by verdict. `Mark` draws the sign in front of a row. */
export function Groups({ hits, chosen, Mark }) {
  return (
    <>
      {KINDS.map(({ kind, title }) => {
        const rows = hits.map((hit, i) => ({ ...hit, i })).filter((hit) => hit.kind === kind)
        return (
          rows.length > 0 && (
            <div key={kind}>
              <h3>{title}</h3>
              {rows.map(({ i, name, quote, say, isNice }) => (
                <div key={i} className={i === chosen ? 'match-row is-chosen' : 'match-row'} data-hit={i}>
                  <Mark kind={kind} />
                  <b>{kind === 'ask' ? quote : name}</b>
                  <small>{kind === 'instead' ? `You asked for ${quote}` : isNice ? 'Nice to have' : 'Must have'}</small>
                  <span>{say}</span>
                </div>
              ))}
            </div>
          )
        )
      })}
      <p className="match-note">How the score works: must-haves count double, a partial match counts half, and similar skills don’t count.</p>
    </>
  )
}

/** The job as it was pasted, with the words that were found. */
export function JobText({ match, onPick }) {
  const { lines, hits, seen, stage } = match
  return lines.map((line, n) => {
    const parts = []
    let end = 0
    for (const [i, hit] of hits.entries()) {
      if (hit.line !== n) continue
      const look = i < seen ? `mark is-${hit.kind}` : 'mark'
      const words = line.slice(hit.from, hit.to)
      parts.push(
        line.slice(end, hit.from),
        stage === 'done' ? (
          <button key={i} type="button" className={look} onClick={() => onPick(i)}>
            {words}
          </button>
        ) : (
          <span key={i} className={look}>
            {words}
          </span>
        ),
      )
      end = hit.to
    }
    return (
      <p key={n} className={n === 0 ? 'is-first' : undefined}>
        {parts}
        {line.slice(end)}
      </p>
    )
  })
}

export const CUT = `Only the first ${MAX_JOB.toLocaleString('en')} characters are read.`

/** Why there is no result, or that a long text was cut. */
export function Trouble({ match, note, className }) {
  const { problem, resetsAt, text } = match
  const words = problem ? explainMatch(problem, resetsAt) : (note ?? (text.length >= MAX_JOB ? CUT : ''))
  if (!words) return null
  return (
    <p role="alert" className={className}>
      {words}
      {isForMail(problem) && (
        <>
          {' '}
          <a href={mailLink('We have a job for you', 'Hi Sarwar, ')}>Email him instead</a>
        </>
      )}
    </p>
  )
}
