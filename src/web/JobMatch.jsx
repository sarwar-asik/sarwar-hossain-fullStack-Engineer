import { useRef } from 'react'
import example from '../data/example.json'
import Icon from '../shared/Icon'
import { SETTLED, animateIn } from '../shared/env'
import { useFirstView } from '../shared/useFirstView'

const UNREAD = { transform: 'scaleY(.3)', opacity: 0.25 }

/** The invitation to paste a job, with the first example's result beside it. */
export default function JobMatch({ onJob, onExample, onNear }) {
  const fieldRef = useRef(null)
  // The blocks fill one after another, as if the job is being read line by line
  const exampleRef = useFirstView((example) => animateIn(example.querySelectorAll('.fit-blocks i'), [UNREAD, SETTLED]))

  function paste(event) {
    const text = event.clipboardData.getData('text').trim()
    if (!text) return
    event.preventDefault()
    onJob(text)
  }

  function submit(event) {
    event.preventDefault()
    onJob(fieldRef.current.value.trim())
  }

  return (
    <section className="sec" aria-label="Job match" onPointerEnter={onNear} onFocus={onNear}>
      <div className="fit">
        <div>
          <h2>Paste your job. See how I fit.</h2>
          <form className="fit-form" onSubmit={submit}>
            <label className="vh" htmlFor="fit-job">
              Job post
            </label>
            {/* No name: before the script is there, the browser would put the text in the address */}
            <input id="fit-job" ref={fieldRef} className="say" type="text" autoComplete="off" placeholder="Paste the job post here" onPaste={paste} />
            <button type="submit" className="go" aria-label="Open job match">
              <Icon name="next" weight={2.6} />
            </button>
          </form>
          <p className="fit-note">The AI reads it through Groq. This site doesn’t keep it.</p>
        </div>
        <button type="button" className="fit-example" ref={exampleRef} aria-haspopup="dialog" onClick={onExample}>
          <span className="fit-number" aria-hidden="true">
            <span>{example.percent}</span>
            <span>%</span>
          </span>
          <span className="fit-blocks" aria-hidden="true">
            {example.kinds.map((kind, i) => (
              <i key={i} className={`is-${kind}`} />
            ))}
          </span>
          <span className="fit-caption">Example: a senior backend role. Open it</span>
        </button>
      </div>
    </section>
  )
}
