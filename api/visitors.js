import { isForeign, redis, reply, visitorId } from './_shared.js'

const KEYS = {
  unique: 'portfolio:visits:total',
  pageviews: 'portfolio:visits:pageviews',
  log: 'portfolio:visits:log',
}
const LOG_CAP = 5000
const DAY = '86400'

function refererOf(value) {
  if (!value || !URL.canParse(value)) return 'direct'
  return new URL(value).hostname.replace(/^www\./, '') || 'direct'
}

const firstMatch = (text, table, fallback) => table.find(([pattern]) => pattern.test(text))?.[1] ?? fallback

const DEVICES = [
  [/iPad|Tablet/i, 'tablet'],
  [/Mobile|Android|iPhone|iPod/i, 'mobile'],
]
const BROWSERS = [
  [/Edg\//i, 'Edge'],
  [/Chrome\//i, 'Chrome'],
  [/Firefox\//i, 'Firefox'],
  [/Safari\//i, 'Safari'],
]
const SYSTEMS = [
  [/Windows/i, 'Windows'],
  [/Android/i, 'Android'],
  [/iPhone|iPad|iOS/i, 'iOS'],
  [/Mac OS X/i, 'macOS'],
  [/Linux/i, 'Linux'],
]

function decodeCity(value) {
  try {
    return decodeURIComponent(value ?? '') || 'unknown'
  } catch {
    return 'unknown'
  }
}

/** Records one visit. The site does not display these numbers, so nothing is returned. */
async function handle(request) {
  if (request.method !== 'POST') return reply(405, 'Method Not Allowed', { Allow: 'POST' })
  if (isForeign(request)) return reply(403, 'Forbidden')

  try {
    const [isNew] = await redis([
      // The key lives for a day and holds a keyed hash, never the address
      ['SET', `portfolio:visits:seen:${await visitorId(request)}`, '1', 'EX', DAY, 'NX'],
      ['INCR', KEYS.pageviews],
    ])

    const agent = request.headers.get('user-agent') ?? ''
    const now = Date.now()
    const visit = {
      ts: now,
      country: request.headers.get('x-vercel-ip-country') ?? 'XX',
      city: decodeCity(request.headers.get('x-vercel-ip-city')),
      ref: refererOf(request.headers.get('referer')),
      device: agent ? firstMatch(agent, DEVICES, 'desktop') : 'unknown',
      browser: firstMatch(agent, BROWSERS, 'other'),
      os: firstMatch(agent, SYSTEMS, 'other'),
      new: Boolean(isNew),
    }
    const writes = [
      ['ZADD', KEYS.log, String(now), JSON.stringify(visit)],
      ['ZREMRANGEBYRANK', KEYS.log, '0', String(-(LOG_CAP + 1))],
    ]
    if (isNew) {
      const { country, device, browser, os, ref } = visit
      writes.push(['INCR', KEYS.unique], ['INCR', `portfolio:stats:day:${new Date(now).toISOString().slice(0, 10)}`])
      for (const [name, value] of Object.entries({ country, device, browser, os, ref })) writes.push(['INCR', `portfolio:stats:${name}:${value}`])
    }
    await redis(writes)
  } catch (error) {
    // Counting is best effort. The visitor has nothing to do with it, so the page is not told.
    console.error('Visit not counted:', error.message)
  }
  return reply(204)
}

export default { fetch: handle }
