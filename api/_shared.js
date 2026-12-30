/** Helpers for the functions in this folder. Files that start with an underscore are not deployed as functions. */

const encoder = new TextEncoder()

export function reply(status, body = null, headers = {}) {
  return new Response(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } })
}

/** True when the request comes from another site, or from something that sends a broken Origin header. */
export function isForeign(request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  return !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')
}

/** Reads the body, but gives up as soon as it is larger than any real request. */
export async function readBody(request, maxBytes) {
  const chunks = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > maxBytes) return { isTooLarge: true }
    chunks.push(chunk)
  }
  try {
    return { json: JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  } catch {
    return { json: null }
  }
}

/** Vercel sets x-real-ip itself, so a visitor cannot choose it. */
const addressOf = (request) => request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'

/** A visitor's address as a keyed hash. Without the secret it cannot be turned back into an address by trying them all. */
export async function visitorId(request) {
  // The Redis token is a secret this server always has, so the chat also works before IP_HASH_SECRET is set
  const secret = process.env.IP_HASH_SECRET || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!secret) throw new Error('No secret to hash addresses with')
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(addressOf(request)))
  return Buffer.from(signature).toString('hex').slice(0, 32)
}

// Redis answers within 0.4 s, but now and then a connection hangs. Asking again beats waiting for it.
const REDIS_TRIES_MS = [1500, 4000]

async function send(commands, timeout) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Redis is not set up')
  const response = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(timeout),
  })
  if (!response.ok) throw new Error(`Redis answered ${response.status}`)
  return response.json()
}

/** Runs several Redis commands in one round trip and returns their results. A second try may count a question twice, never too few. */
export async function redis(commands) {
  const [first, second] = REDIS_TRIES_MS
  const results = await send(commands, first).catch(() => send(commands, second))
  const failed = results.find((item) => item.error)
  if (failed) throw new Error(`Redis: ${failed.error}`)
  return results.map((item) => item.result)
}
