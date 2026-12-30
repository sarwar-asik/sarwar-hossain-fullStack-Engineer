const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// Groq gives each model its own small budget per minute, so the second steps in when the first is busy or hangs.
// The larger one writes better Bangla and keeps to the facts more closely.
const MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']
const SHORT_WAIT_SECONDS = 120

/**
 * Asks each model in turn until one starts to answer. `startTimeouts` has one limit for each model, and the whole
 * answer may take until `timeout`. Gives the response, a refusal, or nothing when no model could be reached.
 */
export async function askGroq(body, { startTimeouts, timeout, visitorGone }) {
  const isOver = AbortSignal.any([visitorGone, AbortSignal.timeout(timeout)])
  let refusal
  for (const [i, model] of MODELS.entries()) {
    const attempt = new AbortController()
    const timer = setTimeout(() => attempt.abort(), startTimeouts[i])
    try {
      const response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: JSON.stringify({ model, reasoning_effort: 'low', ...body }),
        signal: AbortSignal.any([isOver, attempt.signal]),
      })
      if (response.ok) return response
      console.error(`Groq answered ${response.status} for ${model}`)
      // Being busy is the more useful thing to tell the visitor
      if (refusal?.status !== 429) refusal = response
    } catch (error) {
      console.error(`Groq did not answer for ${model}:`, error.message)
      if (isOver.aborted) break
    } finally {
      clearTimeout(timer)
    }
  }
  return refusal
}

/** 'busy' when Groq has room again within minutes, 'site' when the day is used up. */
export const limitOf = (refusal) => (Number(refusal.headers.get('retry-after') ?? Infinity) <= SHORT_WAIT_SECONDS ? 'busy' : 'site')
