import { redis, reply, visitorId } from './_shared.js'

export const MINUTE = 60
export const DAY = 24 * 60 * 60

/**
 * Counts what visitors ask of the AI. `limits` is a list of { name, scope: 'visitor' | 'site', max, seconds }.
 * Each limit starts again at a fixed time, so the page can say when.
 */
export function limiter(prefix, limits) {
  return {
    /** Counts one request. Gives the counters, the one whose limit it breaks if any, and how many the visitor has left today. */
    async count(request) {
      const visitor = await visitorId(request)
      const now = Math.floor(Date.now() / 1000)
      const counters = limits.map((limit) => {
        const period = Math.floor(now / limit.seconds)
        return {
          ...limit,
          key: `portfolio:${prefix}:${limit.name}:${limit.scope === 'site' ? 'all' : visitor}:${period}`,
          resetsAt: (period + 1) * limit.seconds,
        }
      })
      const results = await redis(
        counters.flatMap(({ key, seconds }) => [
          ['INCR', key],
          ['EXPIRE', key, String(seconds)],
        ]),
      )
      const isOver = ({ max }, i) => results[i * 2] > max
      const daily = counters.map(({ max }, i) => max - results[i * 2]).filter((_, i) => counters[i].seconds === DAY)
      return { counters, broken: counters.find(isOver), left: Math.max(0, Math.min(...daily)) }
    },

    /** A request that got no answer must not use up the day, neither the visitor's nor everyone's. */
    async giveBack(counters, broken) {
      const keys = counters.filter((counter) => counter.seconds === DAY && counter !== broken).map(({ key }) => key)
      await redis(keys.map((key) => ['DECR', key])).catch((error) => console.error('Request not given back:', error.message))
    },
  }
}

export const refuse = (limit, resetsAt) => reply(429, JSON.stringify({ limit, resetsAt }), { 'Content-Type': 'application/json' })
