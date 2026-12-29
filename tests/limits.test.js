import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import assistant from '../src/data/assistant.json' with { type: 'json' }
import chat from '../api/chat.js'

// Stand-ins for Redis and Groq, so the counting is tested without either service
const counts = new Map()
let groqStatus = 200
process.env.UPSTASH_REDIS_REST_URL = 'https://redis.test'
process.env.UPSTASH_REDIS_REST_TOKEN = 'not-a-real-token'
globalThis.fetch = async (url, { body }) => {
  if (!String(url).startsWith('https://redis.test')) return new Response('data: [DONE]\n\n', { status: groqStatus })
  const results = JSON.parse(body).map(([command, key]) => {
    if (command !== 'EXPIRE') counts.set(key, (counts.get(key) ?? 0) + (command === 'INCR' ? 1 : -1))
    return { result: counts.get(key) }
  })
  return Response.json(results)
}
console.error = () => {}

const ask = (address = '192.0.2.1') =>
  chat.fetch(
    new Request('https://site.test/api/chat', {
      method: 'POST',
      headers: { host: 'site.test', 'x-real-ip': address },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hi' }] }),
    }),
  )
const nextMinute = () => counts.forEach((_, key) => key.includes(':minute:') && counts.delete(key))
const siteCount = () => [...counts].find(([key]) => key.includes(':site:'))[1]

beforeEach(() => {
  counts.clear()
  groqStatus = 200
})

test('each answer tells how many questions are left', async () => {
  assert.equal((await ask()).headers.get('X-Questions-Left'), String(assistant.questionsPerDay - 1))
  assert.equal((await ask()).headers.get('X-Questions-Left'), String(assistant.questionsPerDay - 2))
})

test('a refused question does not count', async () => {
  for (let i = 0; i < 6; i++) await ask()
  const refused = await ask()
  assert.equal(refused.status, 429)
  const { limit, resetsAt } = await refused.json()
  assert.equal(limit, 'minute')
  assert.ok(resetsAt * 1000 - Date.now() <= 60_000)
  nextMinute()
  assert.equal((await ask()).headers.get('X-Questions-Left'), String(assistant.questionsPerDay - 7))
  assert.equal(siteCount(), 7)
})

test('a question the AI could not answer does not count', async () => {
  groqStatus = 500
  assert.equal((await ask()).status, 502)
  groqStatus = 200
  assert.equal((await ask()).headers.get('X-Questions-Left'), String(assistant.questionsPerDay - 1))
})

test('the last question is answered, the next one gets the time of the reset', async () => {
  for (let i = 1; i < assistant.questionsPerDay; i++) {
    nextMinute()
    await ask()
  }
  nextMinute()
  const last = await ask()
  assert.equal(last.status, 200)
  assert.equal(last.headers.get('X-Questions-Left'), '0')
  const { limit, resetsAt } = await (await ask()).json()
  assert.equal(limit, 'day')
  assert.equal(resetsAt % 86_400, 0)
  assert.equal(siteCount(), assistant.questionsPerDay)
  assert.equal((await ask('192.0.2.2')).status, 200, 'another visitor can still ask')
})
