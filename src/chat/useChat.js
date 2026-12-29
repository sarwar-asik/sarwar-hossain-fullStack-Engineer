import { useEffect, useRef, useState } from 'react'
import { buzz } from '../shared/env'

const MAX_SENT = 8
const TIMEOUT_MS = 25_000
const EMAIL_INSTEAD = 'Your question is ready to send by email instead.'

const PROBLEMS = {
  offline: ['Offline.', `This chat needs the internet. ${EMAIL_INSTEAD}`],
  minute: ['Slow down.', 'That was a lot of questions in one minute. Wait a moment, then ask again.'],
  day: ['Enough.', `You’ve reached today’s limit. ${EMAIL_INSTEAD}`],
  busy: ['One moment.', 'The AI is answering other questions. Wait a minute, then ask again.'],
  site: ['Busy.', `The AI has answered all it can today. ${EMAIL_INSTEAD}`],
  failed: ['Sorry.', `The answer didn’t arrive. ${EMAIL_INSTEAD}`],
}

// Kept outside the component, so closing the chat and opening it again shows the same conversation
let kept = []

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

async function problemOf(response) {
  if (response.status !== 429) return 'failed'
  const { limit } = await response.json().catch(() => ({}))
  return limit in PROBLEMS ? limit : 'site'
}

const toHistory = (messages) =>
  messages
    .filter((m) => !m.problem)
    .flatMap((m) => [
      { role: 'user', content: m.question },
      { role: 'assistant', content: m.answer },
    ])

export function useChat() {
  const [messages, setMessages] = useState(kept)
  const [draft, setDraft] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const request = useRef(null)

  useEffect(() => {
    if (!isBusy) kept = messages
  }, [messages, isBusy])
  useEffect(() => () => request.current?.abort(), [])

  async function ask(text) {
    const question = text.trim()
    if (!question || isBusy) return
    buzz()
    setDraft('')

    const before = messages
    let answer = ''
    const show = (change) => setMessages([...before, { question, answer, ...change }])
    const fail = (problem) => {
      const [verdict, say] = PROBLEMS[problem]
      show({ problem, answer: `${verdict} ${say}` })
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
      if (!response.ok) return fail(await problemOf(response))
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

  return { messages, draft, setDraft, isBusy, ask }
}
