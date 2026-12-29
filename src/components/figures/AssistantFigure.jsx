import { useState } from 'react'

/** Shows the same answer before and after code replaces the AI's references. */
export default function AssistantFigure() {
  const [isRaw, setIsRaw] = useState(true)

  return (
    <figure className="panel">
      <div className="switch" role="group" aria-label="Choose a view of the answer">
        <button type="button" aria-pressed={isRaw} onClick={() => setIsRaw(true)}>AI writes</button>
        <button type="button" aria-pressed={!isRaw} onClick={() => setIsRaw(false)}>Customer sees</button>
      </div>

      <div className="mt-5 min-h-56" aria-live="polite">
        <p>These people could help you price a new product:</p>
        {isRaw ? (
          <ul className="mt-4 space-y-3 font-semibold">
            <li className="rounded-lg border border-line px-4 py-3">Expert number 12</li>
            <li className="rounded-lg border border-line px-4 py-3">Expert number 99</li>
          </ul>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-4 rounded-lg border border-line p-4">
              <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-semibold text-white">12</span>
              <span className="leading-tight">
                <strong className="block text-lg font-semibold">Expert 12</strong>
                <span className="type-small text-ink-soft">Name, price and link from the database</span>
              </span>
            </div>
            <p className="type-small mt-4 text-ink-soft">
              Expert 99 does not exist. The AI made that one up, so the customer never sees it.
            </p>
          </>
        )}
      </div>
      <figcaption className="type-small mt-4 border-t border-line pt-3 text-ink-soft">A simplified example with invented experts.</figcaption>
    </figure>
  )
}
