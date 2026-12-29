import { useState } from 'react'

const SEARCH = { working: 'Updated', down: 'Down, message waiting', recovered: 'Caught up' }
const ACTIONS = {
  working: { label: 'Break search', next: 'down' },
  down: { label: 'Repair search', next: 'recovered' },
  recovered: { label: 'Break search', next: 'down' },
}
const EXPLANATION = {
  working: 'The change is announced once, and each part updates itself.',
  down: 'Search is broken, but the feed and reviews carry on. The message for search waits.',
  recovered: 'The waiting message was tried again. Nobody had to step in.',
}

function Receiver({ name, status, isDown }) {
  return (
    <li className="flex min-h-13 items-center justify-between gap-4 border-b border-line leading-tight">
      <span className="flex items-center gap-3 font-semibold">
        <span aria-hidden="true" className={`size-3 rounded-full border-2 border-accent ${isDown ? '' : 'bg-accent'}`} />
        {name}
      </span>
      <span className={`type-small text-right ${isDown ? 'font-semibold' : 'text-ink-soft'}`}>{status}</span>
    </li>
  )
}

/** One change, three parts that need to know, and a button to break one of them. */
export default function SyncFigure() {
  const [state, setState] = useState('working')
  const action = ACTIONS[state]

  return (
    <figure className="panel">
      <p className="rounded-lg bg-brand px-4 py-3 font-semibold leading-tight text-white">Someone updates their profile</p>
      <ul className="mt-2">
        <Receiver name="Feed" status="Updated" />
        <Receiver name="Search" status={SEARCH[state]} isDown={state === 'down'} />
        <Receiver name="Reviews" status="Updated" />
      </ul>
      <p role="status" className="type-small mt-4 min-h-[4.5rem]">{EXPLANATION[state]}</p>
      <button type="button" className="btn btn-ink w-full" onClick={() => setState(action.next)}>{action.label}</button>
    </figure>
  )
}
