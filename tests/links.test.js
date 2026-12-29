import assert from 'node:assert/strict'
import { test } from 'node:test'
import knowledge from '../src/data/knowledge.json' with { type: 'json' }
import { LINKS, partsOf, plainText } from '../src/chat/links.js'

const urls = (answer) => partsOf(answer).flatMap((part) => part.url ?? [])

test('a code becomes the real link', () => {
  assert.deepEqual(urls('Write to him at [email].'), [LINKS.email.url])
  assert.equal(plainText('Write to him at [email].'), `Write to him at ${LINKS.email.label}.`)
})

test('spaces inside a code do no harm', () => {
  assert.deepEqual(urls('[ email ]-এ লিখুন।'), [LINKS.email.url])
  assert.equal(plainText('Write to [ em'), 'Write to ')
})

test('an address the AI wrote itself never reaches the visitor', () => {
  assert.deepEqual(urls('Write to wrong.person@example.com'), [LINKS.email.url])
  assert.equal(plainText('See https://example.com/fake now'), 'See  now')
  assert.equal(plainText('See [made-up] now'), 'See  now')
})

test('a code that is still arriving stays hidden', () => {
  assert.equal(plainText('Write to him at [ema'), 'Write to him at ')
})

test('the notes only use codes that exist', () => {
  for (const { id, text } of knowledge) {
    assert.doesNotMatch(text, /https?:|@/, id)
    for (const [, code] of text.matchAll(/\[([a-z-]+)\]/g)) assert.ok(code in LINKS, `${id} uses [${code}]`)
  }
})
