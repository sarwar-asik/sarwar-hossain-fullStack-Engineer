import { useEffect, useRef, useState } from 'react'
import { buzz } from '../shared/env'
import { explain, problemOf } from './problems'

const MAX_SENT = 8
const TIMEOUT_MS = 25_000

// Kept outside the component, so closing the chat and opening it again shows the same conversation
let kept = []
let keptLeft = null

/** An answer opens with a short verdict, such as "Yes." or "Not yet.", which is shown large. */
export function splitAnswer(text) {
  const match = /^\s*([^.!?।\n[]{1,24}[.!?।])(?:\s+([\s\S]*))?$/.exec(text)
  return match ? { verdict: match[1], say: match[2] ?? '' } : { verdict: '', say: text.trim() }
}

/** Calls onText for each piece of a server-sent-events answer. */
async function readAnswer(body, onText) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    buffer += value
    const lines = buffer.split('\n')
    buffer = lines.pop()
    for (const line of lines) {
      const payload = line.startsWith('data: ') ? line.slice(6).trim() : ''
      if (!payload || payload === '[DONE]') continue
      const text = JSON.parse(payload).choices?.[0]?.delta?.content
      if (text) onText(text)
    }
  }
}

const toHistory = (messages) =>
  messages
    .filter((m) => !m.problem)
    .flatMap((m) => [
      { role: 'user', content: m.question },
      { role: 'assistant', content: m.answer },
    ])

/** `given` is { text }, a question to put in the box. A new object puts it there again. */
export function useChat(given) {
  const [messages, setMessages] = useState(kept)
  const [draft, setDraft] = useState(given?.text ?? '')
  const [taken, setTaken] = useState(given)
  const [isBusy, setIsBusy] = useState(false)
  const [left, setLeft] = useState(keptLeft)
  const request = useRef(null)

  if (given && given !== taken) {
    setTaken(given)
    setDraft(given.text)
  }

  useEffect(() => {
    if (!isBusy) kept = messages
  }, [messages, isBusy])
  useEffect(() => {
    keptLeft = left
  }, [left])
  useEffect(() => () => request.current?.abort(), [])

  async function ask(text) {
    const question = text.trim()
    if (!question || isBusy) return
    buzz()
    setDraft('')

    const before = messages
    let answer = ''
    const show = (change) => setMessages([...before, { question, answer, ...change }])
    const fail = (problem, resetsAt) => {
      if (problem === 'day' || problem === 'site') setLeft(0)
      show({ problem, answer: explain(problem, resetsAt) })
    }

    if (!navigator.onLine) return fail('offline')

    const controller = new AbortController()
    request.current = controller
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    setIsBusy(true)
    show()
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...toHistory(before), { role: 'user', content: question }].slice(-MAX_SENT) }),
        signal: controller.signal,
      })
      if (!response.ok) {
        const { problem, resetsAt } = await problemOf(response)
        return fail(problem, resetsAt)
      }
      const count = response.headers.get('X-Questions-Left')
      if (count !== null) setLeft(Number(count))
      await readAnswer(response.body, (piece) => {
        answer += piece
        show()
      })
      if (!answer.trim()) fail('failed')
    } catch {
      fail(navigator.onLine ? 'failed' : 'offline')
    } finally {
      clearTimeout(timer)
      setIsBusy(false)
    }
  }

  return { messages, left, draft, setDraft, isBusy, ask }
}
