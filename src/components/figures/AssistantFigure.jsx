import { useState } from 'react'

const INTRO = 'For pricing a new product, this person could help:'

/** Shows the same answer before and after code replaces the model's references. */
export default function AssistantFigure() {
  const [isRaw, setIsRaw] = useState(true)

  return (
    <figure className="bg-sheet p-5 lg:p-7">
      <div className="switch" role="group" aria-label="Choose a view of the answer">
        <button type="button" aria-pressed={isRaw} onClick={() => setIsRaw(true)}>Model writes</button>
        <button type="button" aria-pressed={!isRaw} onClick={() => setIsRaw(false)}>You see</button>
      </div>

      <div className="mt-5 min-h-52" aria-live="polite">
        <p>{INTRO}</p>
        {isRaw ? (
          <ul className="mt-4 space-y-3 font-semibold text-mark">
            <li className="border-2 border-dashed border-mark px-4 py-3">see expert 12</li>
            <li className="border-2 border-dashed border-mark px-4 py-3">see expert 99</li>
          </ul>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-4 border-2 border-ink p-4">
              <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center bg-cloth text-xl font-bold text-white">12</span>
              <span className="leading-tight">
                <strong className="block text-xl">Expert 12</strong>
                <span className="type-small text-ink-soft">Name, price and link from the database</span>
              </span>
            </div>
            <p className="type-small mt-4 text-ink-soft">
              Expert 99 was not in the search results. The model made that one up, so it never reaches you.
            </p>
          </>
        )}
      </div>
      <figcaption className="type-small mt-4 border-t border-ruling pt-3 text-ink-soft">
        A simplified illustration with invented experts.
      </figcaption>
    </figure>
  )
}
