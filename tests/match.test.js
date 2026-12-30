import assert from 'node:assert/strict'
import { test } from 'node:test'
import example from '../src/data/example.json' with { type: 'json' }
import jobs from '../src/data/jobs.json' with { type: 'json' }
import proofs from '../src/data/proofs.json' with { type: 'json' }
import { explainMatch } from '../src/match/problems.js'
import { findHits, linesOf, percentOf, summarise, topOf } from '../src/match/score.js'

const item = (quote, proof, more) => ({ quote, proof, instead: 'none', nice: false, ...more })
const read = (text, ...items) => findHits(linesOf(text), items)

test('every proof can be shown', () => {
  assert.equal(new Set(proofs.map(({ id }) => id)).size, proofs.length)
  for (const { id, name, fit, say, instead } of proofs) {
    assert.ok(name && [0, 0.5, 1].includes(fit), id)
    assert.ok(say || id === 'years', id)
    assert.equal(Boolean(instead), fit === 0, `${id}: only a proof with fit 0 has something instead`)
  }
})

test('everything the examples point at is in their text', () => {
  for (const { id, text, items } of jobs) assert.equal(read(text, ...items).length, items.length, id)
})

test('the example on the page shows its real result', () => {
  const hits = read(jobs[0].text, ...jobs[0].items)
  assert.deepEqual(example, { percent: percentOf(hits), kinds: hits.map(({ kind }) => kind) }, 'update src/data/example.json')
})

test('must-haves count double, close counts half, alternatives do not count', () => {
  const text = 'TypeScript, Kafka, Rust, Redis'
  const hits = read(text, item('TypeScript', 'typescript'), item('Kafka', 'kafka'), item('Rust', 'rust'), item('Redis', 'redis', { nice: true }))
  assert.deepEqual(hits.map(({ kind }) => kind), ['fit', 'close', 'instead', 'fit'])
  assert.equal(percentOf(hits), Math.round((100 * (2 + 1 + 0 + 1)) / 7))
  assert.equal(percentOf(hits, 1), Math.round((100 * 2) / 7))
})

test('words that are not in the job are left out', () => {
  assert.equal(read('We use Google Cloud', item('Go', 'go'), item('TypeScript', 'typescript')).length, 0)
  assert.equal(read('Go and Google Cloud', item('Go', 'go')).length, 1)
})

test('other dashes, quotes and spaces still match, and the visitor’s own words are shown', () => {
  const [hit] = read('Bachelor’s degree\nJoin the on‑call   rotation', item("on-call rotation", 'incidents'))
  assert.equal(hit.quote, 'on‑call rotation')
  assert.equal(read('Bachelor’s degree', item("bachelor's degree", 'degree')).length, 1)
})

test('the same thing counts once, and words are not used twice', () => {
  assert.equal(read('Redis. More Redis. Caching', item('Redis', 'redis'), item('Redis', 'redis'), item('Caching', 'redis')).length, 1)
  assert.equal(read('React Native', item('React Native', 'react-native'), item('React', 'react')).length, 1)
})

test('years are judged by the number', () => {
  const kindOf = (quote) => read(`You have ${quote} behind you`, item(quote, 'years'))[0]?.kind
  assert.equal(kindOf('3+ years'), 'fit')
  assert.equal(kindOf('four years'), 'fit')
  assert.equal(kindOf('৩ বছর'), 'fit')
  assert.equal(kindOf('5-7 years'), 'close')
  assert.equal(kindOf('10 years'), 'instead')
  assert.equal(kindOf('several years'), 'fit')
  assert.equal(kindOf('twelve years'), 'instead')
  assert.equal(kindOf('a decade'), 'instead')
  assert.equal(kindOf('15 years 6 months'), 'instead')
  assert.equal(kindOf('6 months to 2 years'), 'fit')
  assert.equal(kindOf('6 months'), 'fit')
  assert.equal(kindOf('years of practice'), 'ask', 'never left out')
})

test('what he does not have is never called a fit', () => {
  const hits = read('Elixir, GCP, driving licence', item('Elixir', 'none', { instead: 'nestjs' }), item('GCP', 'none', { instead: 'azure' }), item('driving licence', 'none'))
  assert.deepEqual(hits.map(({ kind, name }) => [kind, name]), [['instead', 'NestJS'], ['instead', 'AWS'], ['ask', 'Ask him']])
  assert.equal(percentOf(hits), 0)
  assert.equal(summarise(hits).title, 'Let’s talk first.')
})

test('the summary promises something similar only when there is one for all the rest', () => {
  const text = 'TypeScript, Redis, Rust, German'
  const most = [item('TypeScript', 'typescript'), item('Redis', 'redis'), item('Rust', 'rust')]
  assert.match(summarise(read(text, ...most)).why, /2 of the 3 .* similar for the rest/)
  assert.doesNotMatch(summarise(read(text, ...most, item('German', 'none'))).why, /similar/)
})

test('the strongest proofs come first', () => {
  const text = 'TypeScript, NestJS, Redis, LLM'
  const hits = read(text, item('TypeScript', 'typescript'), item('NestJS', 'nestjs'), item('Redis', 'redis'), item('LLM', 'llm'))
  assert.deepEqual(topOf(hits).map(({ id }) => id), ['llm', 'redis', 'nestjs'])
})

test('a problem is explained in words', () => {
  const now = new Date(2026, 11, 29, 15, 0, 0)
  assert.match(explainMatch('minute', now / 1000 + 34, now), /in 34 seconds/)
  assert.match(explainMatch('day', now / 1000 + 3600, now), /all 5 jobs for today\. .* today at 4:00\sPM/)
  assert.doesNotMatch(explainMatch('site', undefined, now), /undefined|NaN/)
  assert.match(explainMatch('anything'), /Try again/)
})

test('two numbers of years are two things', () => {
  const hits = read('8+ years in software, 3+ years of React', item('8+ years', 'years'), item('3+ years', 'years'))
  assert.deepEqual(hits.map(({ kind }) => kind), ['instead', 'fit'])
  assert.equal(new Set(hits.map(({ key }) => key)).size, 2)
})

test('a must-have stays one, wherever the job says so', () => {
  const nice = item('caching', 'redis', { nice: true })
  const must = item('Redis', 'redis')
  for (const [text, items] of [['caching, Redis', [nice, must]], ['Redis, caching', [must, nice]]]) assert.deepEqual(read(text, ...items).map(({ isNice }) => isNice), [false])
})

test('the name of a tool is found before the everyday word', () => {
  const hits = read('We go further than the rest.\nYou know Go and REST', item('Go', 'go'), item('REST', 'rest'))
  assert.deepEqual(hits.map(({ line, quote }) => [line, quote]), [[1, 'Go'], [1, 'REST']])
  assert.equal(read('you know typescript', item('TypeScript', 'typescript')).length, 1)
})

test('Bangla digits match the ones the AI wrote', () => {
  assert.equal(read('৫ বছরের অভিজ্ঞতা', item('5 বছরের অভিজ্ঞতা', 'years'))[0].quote, '৫ বছরের অভিজ্ঞতা')
})

test('ordinary work counts, in the words of the job, and never as a highlight', () => {
  const text = 'Write reusable modules. Work with the team. TypeScript, Express, MySQL'
  const everyday = [item('Write reusable modules', 'everyday'), item('Work with the team', 'everyday')]
  const hits = read(text, ...everyday, item('TypeScript', 'typescript'), item('Express', 'express'), item('MySQL', 'mysql'))
  assert.deepEqual(hits.slice(0, 2).map(({ kind, name }) => [kind, name]), [['fit', 'Write reusable modules'], ['fit', 'Work with the team']])
  assert.equal(percentOf(hits), 100)
  assert.ok(topOf(hits).every(({ id }) => id !== 'everyday'))
  assert.equal(read('Solidity', item('Solidity', 'none', { instead: 'everyday' }))[0].kind, 'ask', 'never an alternative')
})

test('Laravel is close, Vue is not', () => {
  const hits = read('Laravel and Vue.js', item('Laravel', 'laravel'), item('Vue.js', 'vue'))
  assert.deepEqual(hits.map(({ kind, name }) => [kind, name]), [['close', 'Laravel'], ['instead', 'React and Next.js']])
})

test('a fit is not called strong while a must-have is missing', () => {
  const text = 'TypeScript, Node.js, Redis, Docker, MySQL, React, Vue.js'
  const most = [item('TypeScript', 'typescript'), item('Node.js', 'nodejs'), item('Redis', 'redis'), item('Docker', 'docker'), item('MySQL', 'mysql'), item('React', 'react')]
  for (const [nice, title] of [[false, 'Good fit.'], [true, 'Strong fit.']]) {
    const summary = summarise(read(text, ...most, item('Vue.js', 'vue', { nice })))
    assert.ok(summary.percent >= 80)
    assert.equal(summary.title, title)
  }
})
