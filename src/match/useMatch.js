import { useEffect, useRef, useState } from 'react'
import { problemOf } from '../chat/problems'
import jobs from '../data/jobs.json'
import { buzz, isCalm } from '../shared/env'
import { mailLink } from '../shared/useContact'
import { MAX_JOB, MIN_FOUND, MIN_JOB, findHits, linesOf, percentOf, summarise, topOf } from './score'

const TIMEOUT_MS = 30_000
const FIRST_MS = 420
const LAST_MS = 650
const eachMs = (count) => Math.max(110, Math.min(260, 2900 / count))

export const EXAMPLES = jobs.map(({ id, label, text }) => ({ id, label, text }))
export const EXAMPLE = jobs[0].text
const isExample = (text) => jobs.some((job) => job.text === text)

// Kept outside the component, so closing the page and opening it again keeps the visitor's text, and the same text is not read twice
let keptText = ''
let keptRead = null

const PASTE = { stage: 'paste', problem: null, resetsAt: undefined, lines: [], hits: [], seen: 0, isCut: false }

/** Gives the list for a job, or throws { problem, resetsAt }. The examples come with theirs, so they cost nothing and work offline. */
async function readJob(text, signal) {
  const known = [...jobs, keptRead].find((job) => job?.text === text)
  if (known) return known.items
  if (!navigator.onLine) throw { problem: 'offline' }
  let response
  try {
    response = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job: text }),
      signal,
    })
    if (response.ok) {
      const { items } = await response.json()
      keptRead = { text, items }
      return items
    }
  } catch {
    throw { problem: navigator.onLine ? 'failed' : 'offline' }
  }
  if (response.status === 413) throw { problem: 'long' }
  throw await problemOf(response)
}

function mailOf(hits, percent) {
  const names = (...kinds) => hits.filter((hit) => kinds.includes(hit.kind)).map((hit) => (kinds.includes('ask') ? hit.quote : hit.name)).join(', ')
  const close = names('close')
  const open = names('instead', 'ask')
  const body = [
    `Hi Sarwar,\n\nYour portfolio gave our job ${percent}%.\n\nWhat fits: ${names('fit') || 'none'}`,
    close && `\nWhat partly fits: ${close}`,
    open && `\nI’d like to ask about: ${open}`,
    '\n\nCan we talk?',
  ]
  return mailLink(`We have a job for you, ${percent}% match`, body.filter(Boolean).join(''))
}

/**
 * Paste, read, result. While `stage` is 'read' the list arrives, and then `seen` counts up through it.
 * `start` is a text to read at once.
 */
export function useMatch(start) {
  const [text, setText] = useState(start || keptText)
  const [state, setState] = useState(PASTE)
  const request = useRef(null)
  const { stage, hits, seen } = state

  useEffect(() => {
    if (!isExample(text)) keptText = text
  }, [text])

  async function check(job = text) {
    const wanted = job.slice(0, MAX_JOB).trim()
    request.current?.abort()
    setText(job.slice(0, MAX_JOB))
    if (wanted.length < MIN_JOB) return setState({ ...PASTE, problem: 'short' })
    buzz()

    const controller = new AbortController()
    request.current = controller
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    const lines = linesOf(wanted)
    setState({ ...PASTE, stage: 'read', lines, isCut: job.length >= MAX_JOB })
    try {
      const found = findHits(lines, await readJob(wanted, controller.signal))
      if (request.current !== controller) return
      if (found.length < MIN_FOUND) return setState({ ...PASTE, problem: found.length ? 'few' : 'empty' })
      setState((now) => ({ ...now, hits: found, ...(isCalm() && { stage: 'done', seen: found.length }) }))
    } catch ({ problem = 'failed', resetsAt }) {
      if (request.current === controller) setState({ ...PASTE, problem, resetsAt })
    } finally {
      clearTimeout(timer)
    }
  }

  const checkRef = useRef(check)
  useEffect(() => {
    if (start) checkRef.current(start)
    return () => {
      request.current?.abort()
      request.current = null
    }
  }, [start])

  useEffect(() => {
    if (stage !== 'read' || !hits.length) return
    const isLast = seen === hits.length
    const timer = setTimeout(
      () => {
        if (isLast) buzz()
        setState((now) => (isLast ? { ...now, stage: 'done' } : { ...now, seen: seen + 1 }))
      },
      isLast ? LAST_MS : seen ? eachMs(hits.length) : FIRST_MS,
    )
    return () => clearTimeout(timer)
  }, [stage, hits, seen])

  function write(next) {
    setText(next)
    if (state.problem) setState(PASTE)
  }

  function again() {
    setText(isExample(text) ? keptText : '')
    setState(PASTE)
  }

  const summary = summarise(hits)
  const tops = topOf(hits)
  return {
    ...state,
    text,
    write,
    check,
    again,
    summary,
    tops,
    percent: percentOf(hits, seen),
    now: seen ? hits[seen - 1] : null,
    mailTo: mailOf(hits, summary.percent),
    question: tops.length ? `What has he done with ${tops[0].name}?` : 'What is he best at?',
  }
}

/** What the page says while the AI reads. */
export function sayingOf(hit) {
  if (!hit) return 'Reading your job'
  if (hit.kind === 'ask') return `Found ${hit.quote}`
  return hit.kind === 'instead' ? `Similar: ${hit.name}` : `Found ${hit.name}`
}

/** The text on the clipboard, or nothing when the browser does not hand it over. */
export async function readClipboard() {
  try {
    return (await navigator.clipboard.readText()).trim()
  } catch {
    return ''
  }
}
