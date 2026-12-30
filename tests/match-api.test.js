import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import assistant from '../src/data/assistant.json' with { type: 'json' }
import match from '../api/match.js'

// Stand-ins for Redis and Groq
const counts = new Map()
let groq
let sent
process.env.UPSTASH_REDIS_REST_URL = 'https://redis.test'
process.env.UPSTASH_REDIS_REST_TOKEN = 'not-a-real-token'
globalThis.fetch = async (url, { body }) => {
  if (!String(url).startsWith('https://redis.test')) {
    sent = JSON.parse(body)
    return groq()
  }
  return Response.json(
    JSON.parse(body).map(([command, key]) => {
      if (command !== 'EXPIRE') counts.set(key, (counts.get(key) ?? 0) + (command === 'INCR' ? 1 : -1))
      return { result: counts.get(key) }
    }),
  )
}
const logged = []
console.error = (...words) => logged.push(words.join(' '))

const answer = (content) => () => Response.json({ choices: [{ message: { content } }] })
const JOB = `Backend engineer. ${'We need TypeScript and Redis. '.repeat(5)}`
const send = (job = JOB, headers = {}) =>
  match.fetch(new Request('https://site.test/api/match', { method: 'POST', headers: { host: 'site.test', 'x-real-ip': '192.0.2.1', ...headers }, body: JSON.stringify({ job }) }))
const nextMinute = () => counts.forEach((_, key) => key.includes(':minute:') && counts.delete(key))
const countOf = (name) => [...counts].find(([key]) => key.includes(`:${name}:`))?.[1]

beforeEach(() => {
  counts.clear()
  logged.length = 0
  groq = answer(JSON.stringify({ items: [{ quote: 'TypeScript', proof: 'typescript', instead: 'none', nice: false }] }))
})

test('gives what the AI pointed at', async () => {
  const response = await send()
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { items: [{ quote: 'TypeScript', proof: 'typescript', instead: 'none', nice: false }] })
  assert.equal(sent.response_format.json_schema.strict, true)
})

test('an id that does not exist never reaches the page', async () => {
  groq = answer(JSON.stringify({ items: [{ quote: 'Redis', proof: 'made-up', instead: '__proto__', nice: true, say: 'He invented it' }, { quote: 5 }, null] }))
  assert.deepEqual((await (await send()).json()).items, [{ quote: 'Redis', proof: 'none', instead: 'none', nice: true }])
})

test('too short, too long or not a text is refused before it counts', async () => {
  for (const job of ['Too short', 'x'.repeat(8001), { a: 1 }]) assert.equal((await send(job)).status, 400)
  assert.equal((await send('ক'.repeat(20_000))).status, 413)
  assert.equal((await send(JOB, { origin: 'https://other.test' })).status, 403)
  assert.equal(counts.size, 0)
})

test('a job that got no answer does not count', async () => {
  for (const broken of [answer('I’m sorry'), () => new Response('{}', { status: 400 }), () => new Response('not json')]) {
    groq = broken
    assert.equal((await send()).status, 502)
    nextMinute()
  }
  assert.equal(countOf('day'), 0)
  assert.equal(countOf('site'), 0)
})

test('the daily limit gives the time of the reset, and is not shared with the chat', async () => {
  for (let i = 0; i < assistant.jobsPerDay; i++) {
    assert.equal((await send()).status, 200)
    nextMinute()
  }
  const refused = await send()
  assert.equal(refused.status, 429)
  const { limit, resetsAt } = await refused.json()
  assert.equal(limit, 'day')
  assert.equal(resetsAt % 86_400, 0)
  assert.equal(countOf('site'), assistant.jobsPerDay)
  assert.ok([...counts.keys()].every((key) => key.startsWith('portfolio:match:')))
})

test('Groq being busy is told apart from its day being used up', async () => {
  groq = () => new Response('{}', { status: 429, headers: { 'retry-after': '20' } })
  assert.equal((await (await send()).json()).limit, 'busy')
  nextMinute()
  groq = () => new Response('{}', { status: 429, headers: { 'retry-after': '9000' } })
  assert.equal((await (await send()).json()).limit, 'site')
})

test('a job that is too long for Groq is told so', async () => {
  groq = () => new Response('{}', { status: 413 })
  assert.equal((await send()).status, 413)
  assert.equal(countOf('day'), 0)
})

test('the job never ends up in the logs', async () => {
  groq = answer('no list')
  await send()
  assert.ok(logged.length > 0)
  assert.ok(logged.every((line) => !line.includes('TypeScript')))
})
