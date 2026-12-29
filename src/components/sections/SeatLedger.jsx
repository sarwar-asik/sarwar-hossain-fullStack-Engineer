import { HOLD_MS, TOTAL_SEATS, YOU, useSeatLedger } from '../../hooks/useSeatLedger'

const STATUS_TEXT = { paid: 'Paid', lapsed: 'Hold ran out', refunded: 'Refunded' }

const NOTES = [
  {
    title: 'The rule',
    body: 'Count the people whose payment succeeded, plus those still paying inside a short hold window. Leave out anyone being refunded.',
  },
  {
    title: 'What it buys',
    body: 'No job has to release abandoned seats, and there is no counter to repair after a crash. A stale hold frees its seat simply by getting old.',
  },
  {
    title: 'What it costs',
    body: 'Every “how many are left?” is a query over the records, so that query has to stay quick. I think that is a fair price for a number you can trust.',
  },
]

function Seats({ paid, held }) {
  const statuses = Array.from({ length: TOTAL_SEATS }, (_, i) => {
    if (i < paid) return 'paid'
    return i < paid + held ? 'held' : 'free'
  })
  return (
    <div className="grid grid-cols-6 gap-2" aria-hidden="true">
      {statuses.map((status, i) => (
        <span key={i} className="seat" data-status={status} />
      ))}
    </div>
  )
}

function Sum({ seats }) {
  const terms = [
    { value: TOTAL_SEATS, label: 'seats' },
    { sign: '−', value: seats.paid, label: 'paid' },
    { sign: '−', value: seats.held, label: 'held' },
    { sign: '=', value: seats.left, label: 'left', isResult: true },
  ]
  return (
    <p className="tabular mt-5 flex items-end justify-between leading-none">
      {terms.map(({ sign, value, label, isResult }) => (
        <span key={label} className="contents">
          {sign && <span className="pb-6 text-2xl text-ink-soft">{sign} </span>}
          <span className={`text-center ${isResult ? 'text-mark' : ''}`}>
            <span className="block text-5xl font-bold [font-stretch:80%]">{value}</span>{' '}
            <span className="type-small font-medium">{label}</span>
          </span>{' '}
        </span>
      ))}
    </p>
  )
}

function Record({ record, onAct }) {
  const { id, who, status, secondsLeft } = record
  const isHeld = status === 'held'
  const isOver = status === 'lapsed' || status === 'refunded'

  return (
    <li className="record relative flex min-h-14 items-center gap-3 border-b border-ruling py-1.5">
      <span className={`min-w-0 flex-1 leading-tight ${isOver ? 'text-ink-soft' : ''}`}>
        <span className={`font-semibold ${isOver ? 'line-through' : ''}`}>{who}</span>
        <span className="type-small tabular block text-ink-soft">
          {isHeld ? `Held for ${secondsLeft} s` : STATUS_TEXT[status]}
        </span>
      </span>
      {isHeld && (
        <button type="button" className="btn btn-cloth" onClick={() => onAct('pay', id)}>
          Pay
        </button>
      )}
      {status === 'paid' && (
        <button type="button" className="btn btn-ink" onClick={() => onAct('refund', id)}>
          Refund<span className="sr-only"> {who}</span>
        </button>
      )}
      {isHeld && (
        <span
          aria-hidden="true"
          className="hold-bar absolute inset-x-0 -bottom-0.5 h-1 bg-mark"
          style={{ '--hold': `${HOLD_MS}ms` }}
        />
      )}
    </li>
  )
}

export default function SeatLedger() {
  const { records, seats, message, act } = useSeatLedger()

  return (
    <section id="ledger" aria-labelledby="ledger-heading" className="binding">
      <div className="bound py-20 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-20">
          <div>
            <h2 id="ledger-heading" className="type-heading max-w-[13ch]">How many seats are left?</h2>
            <div className="mt-6 max-w-[58ch] space-y-4">
              <p>
                Webinars on StarConnect sell a fixed number of seats. The tempting way to track them is to store a number
                and subtract one per booking. Then a payment stalls, someone closes the app, a refund arrives a day later,
                and the number is quietly wrong.
              </p>
              <p>
                So when I built webinar booking, nothing stored the number. Seats are counted from the booking records each
                time somebody asks.
              </p>
              <p className="font-semibold">
                This is a small working model of that idea. Book a seat, then don’t pay for it.
              </p>
            </div>
          </div>

          <div className="bg-sheet p-5 lg:row-span-2 lg:self-start lg:p-7">
            <Seats {...seats} />
            <Sum seats={seats} />

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" className="btn btn-cloth" onClick={() => act('book')}>Book a seat</button>
              <button type="button" className="btn btn-ink" onClick={() => act('guest')}>Add a guest</button>
            </div>

            <p role="status" className="type-small mt-4 flex min-h-[4.5rem] items-center font-medium">{message}</p>

            <h3 className="border-b-2 border-ink pb-1 font-bold">Booking records</h3>
            <ul className="h-72 overflow-y-auto overscroll-contain" tabIndex={0} aria-label="Booking records, newest first">
              {records.map((record) => (
                <Record key={record.id} record={record} onAct={act} />
              ))}
            </ul>
            <button type="button" className="link mt-3 min-h-11 font-semibold" onClick={() => act('reset')}>
              Start again
            </button>
          </div>

          <div>
            <dl className="max-w-[58ch] space-y-5">
              {NOTES.map(({ title, body }) => (
                <div key={title}>
                  <dt className="font-bold">{title}</dt>
                  <dd className="text-ink-soft">{body}</dd>
                </div>
              ))}
            </dl>
            <p className="type-small mt-6 max-w-[58ch] text-ink-soft">
              The model runs in your browser with made-up guests. Here a hold lasts {HOLD_MS / 1000} seconds; the real one
              gives people minutes. “{YOU}” can hold one seat at a time, as on the real thing.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
