import { useState } from 'react'

const SEARCH = { working: 'Updated', down: 'Down. Message waiting', recovered: 'Caught up' }
const ACTIONS = {
  working: { label: 'Take search down', next: 'down' },
  down: { label: 'Bring search back', next: 'recovered' },
  recovered: { label: 'Take search down', next: 'down' },
}
const EXPLANATION = {
  working: 'The profile service announces the change once. Each service updates its own copy.',
  down: 'Search is down, but the profile, feed and reviews carry on. The message waits in a holding queue.',
  recovered: 'The waiting message was tried again and search now agrees with the others. Nobody had to step in.',
}

function Receiver({ name, status, isDown }) {
  return (
    <li className="relative flex min-h-14 items-center justify-between gap-4 pl-8 leading-tight">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1/2 w-5 border-t-2 border-dashed ${isDown ? 'border-ruling' : 'border-mark'}`}
      />
      <span className={`font-semibold ${isDown ? 'text-ink-soft line-through' : ''}`}>{name}</span>
      <span className={`type-small text-right ${isDown ? 'font-semibold text-mark' : 'text-ink-soft'}`}>{status}</span>
    </li>
  )
}

/** One change, three services that need to know, and a switch to break one of them. */
export default function SyncFigure() {
  const [state, setState] = useState('working')
  const action = ACTIONS[state]

  return (
    <figure className="bg-sheet p-5 lg:p-7">
      <p className="bg-ink px-4 py-3 font-semibold leading-tight text-page">An expert adds a new skill</p>
      <ul className="ml-4 border-l-2 border-dashed border-mark pb-1">
        <Receiver name="Feed" status="Updated" />
        <Receiver name="Search" status={SEARCH[state]} isDown={state === 'down'} />
        <Receiver name="Reviews" status="Updated" />
      </ul>
      <p role="status" className="type-small mt-4 min-h-[4.5rem]">{EXPLANATION[state]}</p>
      <button type="button" className="btn btn-ink mt-2 w-full" onClick={() => setState(action.next)}>
        {action.label}
      </button>
    </figure>
  )
}
