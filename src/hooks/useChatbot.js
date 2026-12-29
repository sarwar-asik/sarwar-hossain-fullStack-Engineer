import { useCallback, useEffect, useRef, useState } from 'react'

const STORE_KEY = 'sarwar-ai-chat'
const STORE_VERSION = 2
const STORE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const MAX_STORED = 30
const MAX_SENT = 8

const QUOTA_KEY = 'sarwar-ai-quota'
const PER_MINUTE = 6
const PER_DAY = 25
const MINUTE_MS = 60_000
const DAY_MS = 86_400_000

export const CHAT_ERRORS = {
  minute: `That was ${PER_MINUTE} questions in a minute. Wait a moment, then ask again.`,
  day: `You have reached today's limit of ${PER_DAY} questions. Email Sarwar instead, or come back tomorrow.`,
  busy: 'The AI service is busy. Try again in a minute.',
  failed: 'The answer did not arrive. Check your connection and ask again.',
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is full or blocked: the chat still works for this visit
  }
}

function readMessages() {
  const saved = readJson(STORE_KEY)
  const isFresh = saved?.v === STORE_VERSION && Date.now() - saved.savedAt < STORE_TTL_MS
  return isFresh && Array.isArray(saved.messages) ? saved.messages : []
}

/** Records one question. Returns the limit it would break, or null when it may be sent. */
function claimQuota() {
  const now = Date.now()
  const saved = readJson(QUOTA_KEY)
  const today = (Array.isArray(saved) ? saved : []).filter((t) => now - t < DAY_MS)
  if (today.length >= PER_DAY) return 'day'
  if (today.filter((t) => now - t < MINUTE_MS).length >= PER_MINUTE) return 'minute'
  writeJson(QUOTA_KEY, [...today, now])
  return null
}

/** Calls onText for each piece of a server-sent-events answer. */
async function readAnswer(body, onText) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) return
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const payload = line.startsWith('data: ') ? line.slice(6).trim() : ''
      if (!payload || payload === '[DONE]') continue
      const text = JSON.parse(payload).choices?.[0]?.delta?.content
      if (text) onText(text)
    }
  }
}

export function useChatbot() {
  const [messages, setMessages] = useState(readMessages)
  const [isAnswering, setIsAnswering] = useState(false)
  const [error, setError] = useState(null)
  const abortRef = useRef(null)

  useEffect(() => {
    if (isAnswering) return
    writeJson(STORE_KEY, { v: STORE_VERSION, savedAt: Date.now(), messages: messages.slice(-MAX_STORED) })
  }, [messages, isAnswering])

  useEffect(() => () => abortRef.current?.abort(), [])

  const ask = useCallback(
    async (text) => {
      const question = text.trim()
      if (!question || isAnswering) return false

      const brokenLimit = claimQuota()
      if (brokenLimit) {
        setError(brokenLimit)
        return false
      }

      const history = [...messages, { role: 'user', content: question }]
      const controller = new AbortController()
      abortRef.current = controller
      setError(null)
      setIsAnswering(true)
      setMessages(history)

      let answer = ''
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history.slice(-MAX_SENT) }),
          signal: controller.signal,
        })
        if (!res.ok) {
          setError(res.status === 429 ? 'busy' : 'failed')
          return true
        }
        await readAnswer(res.body, (piece) => {
          answer += piece
          setMessages([...history, { role: 'assistant', content: answer }])
        })
        if (!answer) setError('failed')
      } catch (err) {
        if (err.name !== 'AbortError') setError('failed')
      } finally {
        // A cleared chat has already started afresh; leave its state alone
        if (abortRef.current === controller) setIsAnswering(false)
      }
      return true
    },
    [isAnswering, messages],
  )

  const clear = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setMessages([])
    setIsAnswering(false)
    setError(null)
  }, [])

  return { messages, isAnswering, error, ask, clear }
}
