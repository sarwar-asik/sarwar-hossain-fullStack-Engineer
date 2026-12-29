import { useEffect, useReducer } from 'react'

export const TOTAL_SEATS = 6
export const HOLD_MS = 12_000
const TICK_MS = 250

export const YOU = 'You'

/** A pending record is a hold until it is older than the hold window. Nothing marks it as lapsed. */
export function statusOf(record, now) {
  if (record.status !== 'pending') return record.status
  return now - record.createdAt < HOLD_MS ? 'held' : 'lapsed'
}

/** Seats are counted from the records every time. No total is stored anywhere. */
export function countSeats(records, now) {
  const paid = records.filter((r) => statusOf(r, now) === 'paid').length
  const held = records.filter((r) => statusOf(r, now) === 'held').length
  return { paid, held, left: TOTAL_SEATS - paid - held }
}

const seed = {
  now: 0,
  nextId: 4,
  records: [3, 2, 1].map((id) => ({ id, who: `Guest ${id}`, status: 'paid', createdAt: 0 })),
  message: 'Three guests have paid. Three seats are left.',
}

function setStatus(state, id, status, message) {
  return {
    ...state,
    records: state.records.map((r) => (r.id === id ? { ...r, status } : r)),
    message,
  }
}

function addRecord(state, record, message) {
  return {
    ...state,
    nextId: state.nextId + 1,
    records: [{ id: state.nextId, createdAt: state.now, ...record }, ...state.records],
    message,
  }
}

function reducer(previous, action) {
  if (action.type === 'reset') return { ...seed, now: action.now }

  const state = { ...previous, now: action.now }
  const { left } = countSeats(state.records, state.now)

  switch (action.type) {
    case 'tick': {
      const lapsed = state.records.find(
        (r) => statusOf(r, previous.now) === 'held' && statusOf(r, state.now) === 'lapsed',
      )
      return lapsed
        ? { ...state, message: 'Your hold ran out. Nothing had to release the seat: the record is just too old to count.' }
        : state
    }
    case 'book': {
      const mine = state.records.find((r) => r.who === YOU && ['held', 'paid'].includes(statusOf(r, state.now)))
      if (mine) return { ...state, message: 'You already have a seat. Each person counts once.' }
      if (left === 0) return { ...state, message: 'No seats left. Refund a booking, or wait for a hold to run out.' }
      return addRecord(state, { who: YOU, status: 'pending' }, 'Seat held. Pay for it, or do nothing and see what happens.')
    }
    case 'guest':
      if (left === 0) return { ...state, message: 'No seats left, so the guest was turned away before paying.' }
      return addRecord(state, { who: `Guest ${state.nextId}`, status: 'paid' }, 'Another guest booked and paid.')
    case 'pay': {
      const record = state.records.find((r) => r.id === action.id)
      if (!record || statusOf(record, state.now) !== 'held') return state
      return setStatus(state, action.id, 'paid', 'Paid. The same record now counts as a sold seat.')
    }
    case 'refund':
      return setStatus(state, action.id, 'refunded', 'Refunded. The record stays, but it no longer counts, so the seat is free.')
    default:
      return state
  }
}

export function useSeatLedger() {
  const [state, dispatch] = useReducer(reducer, seed)
  const { records, now, message } = state
  const seats = countSeats(records, now)
  const hasHold = seats.held > 0

  // The clock runs only while a hold is counting down
  useEffect(() => {
    if (!hasHold) return
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), TICK_MS)
    return () => clearInterval(id)
  }, [hasHold])

  return {
    records: records.map((r) => ({
      ...r,
      status: statusOf(r, now),
      secondsLeft: Math.ceil((HOLD_MS - (now - r.createdAt)) / 1000),
    })),
    seats,
    message,
    act: (type, id) => dispatch({ type, id, now: Date.now() }),
  }
}
