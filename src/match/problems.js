import assistant from '../data/assistant.json' with { type: 'json' }
import { dayAndTime } from '../chat/problems.js'

const SAFE = 'Your text is safe here.'

/** What the visitor reads when a job was not read. `resetsAt` is in seconds, and missing when nobody knows. */
export function explainMatch(problem, resetsAt, now = new Date()) {
  const back = resetsAt && new Date(resetsAt * 1000)
  switch (problem) {
    case 'short':
      return 'That’s too short to judge. Paste the part that says what you need.'
    case 'empty':
      return 'I can’t find any requirements in there. Paste the part that lists the skills.'
    case 'few':
      return 'I found only one or two things to go on. Paste more of what you need.'
    case 'long':
      return 'That’s too long to read at once. Paste only the part that lists the skills.'
    case 'offline':
      return `You’re offline. ${SAFE} Try again when you’re connected.`
    case 'minute': {
      const seconds = back ? Math.max(1, Math.ceil((back - now) / 1000)) : 60
      return `One moment. You can check the next job in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}. ${SAFE}`
    }
    case 'busy':
      return `The AI is busy with other visitors. Try again in a minute. ${SAFE}`
    case 'day':
      return `You have checked all ${assistant.jobsPerDay} jobs for today. ${back ? `You can check the next one ${dayAndTime(back, now)}.` : 'You can check the next one tomorrow.'}`
    case 'site':
      return `The AI has read all the jobs it can today. It is back ${back ? dayAndTime(back, now) : 'tomorrow'}.`
    default:
      return `The answer didn’t arrive. ${SAFE} Try again.`
  }
}

/** Waiting does not help here, so the page offers his address. */
export const isForMail = (problem) => problem === 'day' || problem === 'site' || problem === 'failed'
