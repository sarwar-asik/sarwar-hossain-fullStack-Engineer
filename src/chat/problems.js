import assistant from '../data/assistant.json' with { type: 'json' }

const EMAIL_INSTEAD = 'Your question is ready to send by email instead.'

/** "today at 6:00 PM" or "tomorrow at 6:00 AM", on the visitor's own clock. */
export function dayAndTime(date, now) {
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date)
  return `${date.toDateString() === now.toDateString() ? 'today' : 'tomorrow'} at ${time}`
}

/** What the visitor reads when there is no answer. `resetsAt` is in seconds, and missing when nobody knows. */
export function explain(problem, resetsAt, now = new Date()) {
  const back = resetsAt && new Date(resetsAt * 1000)
  switch (problem) {
    case 'offline':
      return `Offline. This chat needs the internet. ${EMAIL_INSTEAD}`
    case 'minute': {
      const seconds = back ? Math.max(1, Math.ceil((back - now) / 1000)) : 60
      return `One moment. That was a lot of questions in one minute. You can ask again in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}.`
    }
    case 'busy':
      return 'One moment. The AI is answering other visitors. Ask again in a minute. This question was not counted.'
    case 'day':
      return `Daily limit reached. You have used all ${assistant.questionsPerDay} questions for today. ${back ? `You can ask again ${dayAndTime(back, now)}. ` : ''}${EMAIL_INSTEAD}`
    case 'site':
      return `Daily limit reached. The AI has answered all the questions it can today, from all visitors together. ${back ? `It is back ${dayAndTime(back, now)}. ` : 'It is back tomorrow. '}${EMAIL_INSTEAD}`
    default:
      return `Sorry. The answer didn’t arrive. ${EMAIL_INSTEAD}`
  }
}

const KNOWN = ['minute', 'busy', 'day', 'site']

/** Reads why the server refused a question. */
export async function problemOf(response) {
  if (response.status !== 429) return { problem: 'failed' }
  const { limit, resetsAt } = await response.json().catch(() => ({}))
  return KNOWN.includes(limit) ? { problem: limit, resetsAt } : { problem: 'site' }
}

/** The line under the text box. `left` is null until the first answer. */
export function questionsLeft(left) {
  if (left === null) return `${assistant.questionsPerDay} questions a day.`
  if (left === 0) return 'No questions left today.'
  return `${left} ${left === 1 ? 'question' : 'questions'} left today.`
}
