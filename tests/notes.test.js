import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findNotes } from '../api/_notes.js'

/** Each question must bring its note among the first three. Add a line here when you add a note. */
const EXPECTED = [
  ['How many years of experience does he have?', 'experience'],
  ['Can he speed up our API?', 'speed'],
  ['Can he stop AI making things up?', 'ai-truth'],
  ['Will he talk to our customers?', 'customers'],
  ['Does he write Rust?', 'rust'],
  ['Has he used Kubernetes?', 'devops'],
  ['Does he know React Native?', 'mobile'],
  ['What is his salary expectation?', 'terms'],
  ['When can he start?', 'notice'],
  ['Does he need visa sponsorship?', 'visa'],
  ['What is his notice period?', 'notice'],
  ['Does he take freelance work?', 'looking-for'],
  ['উনি কি বিদেশে যেতে রাজি?', 'where'],
  ['উনি কবে জয়েন করতে পারবেন?', 'notice'],
  ['Is he open to remote work?', 'where'],
  ['Would he relocate to Dubai?', 'where'],
  ['Has he built AI agents?', 'ai-lab'],
  ['Does he know MCP?', 'ai-lab'],
  ['What has he built with AI?', 'ai'],
  ['Tell me about Amader Hatiya', 'hatiya'],
  ['How does the offline app work?', 'hatiya-tech'],
  ['Why should we hire him?', 'strengths'],
  ['What are his weaknesses?', 'weaknesses'],
  ['What did he study?', 'education'],
  ['Has he led a team?', 'ownership'],
  ['How does he test his code?', 'testing'],
  ['Does he know Go?', 'go'],
  ['Does he know Java?', 'other-languages'],
  ['Does he know Laravel?', 'laravel'],
  ['Has he worked with PHP?', 'laravel'],
  ['What has he done with Responsive interfaces?', 'frontend'],
  ['What has he done with Clean, maintainable code?', 'testing'],
  ['How would he handle a double payment?', 'payments'],
  ['Tell me about refunds', 'Giving money back without losing track of it'],
  ['How old is he?', 'private'],
  ['Is he married?', 'private'],
  ['How was this website built?', 'website'],
  ['Who are you?', 'website'],
  ['Can I see his code?', 'open-source'],
  ['What databases does he use?', 'databases'],
  ['Does he use Kafka?', 'queues'],
  ['Can he do frontend?', 'frontend'],
  ['What are his hobbies?', 'outside-work'],
  ['What is he learning?', 'learning'],
  ['তার কত বছরের অভিজ্ঞতা?', 'experience'],
  ['ওনার বেতন কত?', 'terms'],
  ['তিনি কি পেমেন্ট নিয়ে কাজ করেছেন?', 'payments'],
  ['তিনি কোথায় থাকেন?', 'where'],
  ['tini kothay chakri koren', 'starconnect'],
  ['apnar experience koto bochor?', 'experience'],
  ['ওনাকে কেন হায়ার করব?', 'strengths'],
  ['কোথায় পড়াশোনা করেছেন?', 'education'],
  ['Has he worked with payments?', 'payments'],
  ['How do I contact him?', 'contact'],
  ['Did he do WebRTC?', 'realtime'],
  ['Does he know Elasticsearch?', 'search'],
  ['Has he handled production incidents?', 'incidents'],
  ['Does he use Claude Code?', 'ai-tools'],
  ['What did he do before StarConnect?', 'bright-future-soft'],
  ['Has he worked anywhere besides StarConnect?', 'experience'],
  ['Which companies has he worked for?', 'experience'],
  ['Any other employers?', 'bright-future-soft'],
  ['Is he a good fit for a senior backend role?', 'backend'],
  ['Can he build a mobile app for us?', 'mobile'],
  ['Our site crashes under heavy traffic, can he fix it?', 'speed'],
  ['Can he connect our shop to a courier?', 'integrations'],
  ['We need someone to add AI to our product', 'ai'],
  ['Does he have production experience with Docker and AWS?', 'devops'],
  ['Is he available now?', 'looking-for'],
  ['Does he speak English well?', 'languages'],
  ['Can he work in our time zone?', 'where'],
  ['What is he most proud of?', 'hard-problems'],
  ['What problems has he solved?', 'hard-problems'],
  ['What projects has he done?', 'open-source'],
  ['তিনি কী কী প্রজেক্ট করেছেন?', 'open-source'],
  ['উনি কি এখন চাকরি খুঁজছেন?', 'looking-for'],
  ['tini ki react paren?', 'frontend'],
]

for (const [question, id] of EXPECTED) {
  test(question, () => {
    const found = findNotes(question).map((note) => note.id)
    assert.ok(found.slice(0, 3).includes(id), `wanted ${id}, got ${found.join(', ')}`)
  })
}

test('a follow-up keeps the subject of the question before it', () => {
  const found = findNotes('And where was that?', 'Has he used Kubernetes?').map((note) => note.id)
  assert.ok(found.includes('devops'))
})

test('a question that fits nothing still gets notes', () => {
  assert.ok(findNotes('xyz').length > 0)
})
