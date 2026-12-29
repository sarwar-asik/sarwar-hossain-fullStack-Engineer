import assert from 'node:assert/strict'
import { test } from 'node:test'
import { explain, problemOf, questionsLeft } from '../src/chat/problems.js'

const now = new Date(2026, 11, 29, 15, 0, 0)
const seconds = (date) => date.getTime() / 1000

test('the daily limit says how many, and when it is over', () => {
  const text = explain('day', seconds(new Date(2026, 11, 30, 6, 0)), now)
  assert.match(text, /^Daily limit reached\. You have used all 25 questions for today\. You can ask again tomorrow at 6:00\sAM\./)
  assert.match(explain('day', seconds(new Date(2026, 11, 29, 19, 30)), now), /today at 7:30\sPM/)
})

test('the minute limit counts the seconds', () => {
  assert.match(explain('minute', seconds(now) + 34, now), /again in 34 seconds/)
  assert.match(explain('minute', seconds(now) - 5, now), /again in 1 second\./)
})

test('a limit without a known end gives no made-up time', () => {
  assert.doesNotMatch(explain('site', undefined, now), / at \d/)
  assert.doesNotMatch(explain('day', undefined, now), / at \d/)
})

test('an unknown refusal is still explained', async () => {
  assert.deepEqual(await problemOf(new Response('{"limit":"constructor"}', { status: 429 })), { problem: 'site' })
  assert.deepEqual(await problemOf(new Response('no', { status: 502 })), { problem: 'failed' })
})

test('the line under the box', () => {
  assert.deepEqual([null, 12, 1, 0].map(questionsLeft), ['25 questions a day.', '12 questions left today.', '1 question left today.', 'No questions left today.'])
})
