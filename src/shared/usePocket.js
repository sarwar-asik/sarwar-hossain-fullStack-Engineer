import { useCallback, useEffect, useRef, useState } from 'react'
import projects from '../data/projects.json'
import { buzz, isIdleStill } from './env'
import { sidewaysProps } from './sideways'

/** The first two projects have their own cards; the rest live in the pocket. */
export const FIRST_IN_POCKET = 2
export const pocketProjects = projects.slice(FIRST_IN_POCKET)

const PEEK_EVERY_MS = 2600
const PEEK_FOR_MS = 700

export function cardPose(index, { raised, peeking, isSpilled }) {
  const fromCentre = index - (pocketProjects.length - 1) / 2
  const isRaised = raised === index
  let lift = isSpilled ? '0px' : `${Math.abs(fromCentre) * 9}px`
  if (peeking === index) lift = 'calc(var(--lift) * -0.55)'
  if (isRaised) lift = 'calc(var(--lift) * -1)'
  const turn = isRaised ? 0 : fromCentre * (isSpilled ? 1.5 : 3.2)
  return {
    left: `calc(50% + ${fromCentre} * var(--gap))`,
    zIndex: isRaised ? 8 : index + 1,
    transform: `translate(-50%, ${lift}) rotate(${turn}deg)${isRaised ? ' scale(1.05)' : ''}`,
  }
}

/**
 * Slide across the cards to raise one, let go to open it. The pocket itself lays all of them out.
 * Now and then a card peeks out, until somebody touches it.
 */
export function usePocket(onOpen) {
  const handRef = useRef(null)
  const touched = useRef(false)
  const pressedCard = useRef(false)
  const openedByPointerAt = useRef(0)
  const [raised, setRaised] = useState(-1)
  const [peeking, setPeeking] = useState(-1)
  const [isSpilled, setIsSpilled] = useState(false)

  useEffect(() => {
    if (isIdleStill()) return
    let isVisible = false
    let next = 0
    let hide = 0
    const observer = new IntersectionObserver(([entry]) => (isVisible = entry.isIntersecting))
    observer.observe(handRef.current)
    const timer = setInterval(() => {
      if (touched.current) return clearInterval(timer)
      if (!isVisible) return
      setPeeking(next)
      next = (next + 1) % pocketProjects.length
      hide = setTimeout(() => setPeeking(-1), PEEK_FOR_MS)
    }, PEEK_EVERY_MS)
    return () => {
      observer.disconnect()
      clearInterval(timer)
      clearTimeout(hide)
    }
  }, [])

  function cardUnder(event) {
    const hand = handRef.current
    const box = hand.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    const pocket = hand.querySelector('.pocket')
    const drop = isSpilled ? parseFloat(getComputedStyle(hand).getPropertyValue('--drop')) : 0
    if (y > pocket.offsetTop + drop) return -1

    // On narrow hands the visible strip of a card is left of its middle
    const nudge = hand.offsetWidth < 720 ? 23 : 0
    const cards = Array.from(hand.querySelectorAll('.pull'))
    const distances = cards.map((card) => Math.abs(card.offsetLeft - x + nudge))
    const nearest = distances.indexOf(Math.min(...distances))
    return distances[nearest] < cards[0].offsetWidth * 0.75 ? nearest : -1
  }

  function raiseUnder(event) {
    touched.current = true
    const card = cardUnder(event)
    if (card === raised) return
    if (card >= 0) buzz()
    setRaised(card)
    setPeeking(-1)
  }

  function leave() {
    pressedCard.current = false
    setRaised(-1)
  }

  const handProps = {
    ...sidewaysProps,
    ref: handRef,
    onPointerDown(event) {
      pressedCard.current = cardUnder(event) >= 0
      raiseUnder(event)
      if (pressedCard.current && event.pointerType === 'touch') handRef.current.setPointerCapture(event.pointerId)
    },
    onPointerMove: raiseUnder,
    onPointerUp(event) {
      const card = cardUnder(event)
      if (pressedCard.current && card >= 0) {
        openedByPointerAt.current = performance.now()
        onOpen(card + FIRST_IN_POCKET)
      }
      pressedCard.current = false
    },
    onPointerLeave: leave,
    onPointerCancel: leave,
  }

  const cardProps = (index) => ({
    style: { ...cardPose(index, { raised, peeking, isSpilled }), background: pocketProjects[index].card },
    onFocus: () => !pressedCard.current && setRaised(index),
    onBlur: () => setRaised(-1),
    onClick() {
      // The pointer already opened it; this is a key press or a screen reader
      if (performance.now() - openedByPointerAt.current > 400) onOpen(index + FIRST_IN_POCKET)
    },
  })

  const toggleSpill = useCallback(() => {
    touched.current = true
    pressedCard.current = false
    setIsSpilled((was) => !was)
    setRaised(-1)
    setPeeking(-1)
  }, [])

  const shown = pocketProjects[raised]
  const pocketProps = {
    'aria-expanded': isSpilled,
    onClick: toggleSpill,
    style: { transform: isSpilled ? 'translateY(var(--drop))' : 'none' },
  }
  let title = '5 more in my pocket'
  let say = 'Pull one out'
  if (isSpilled) [title, say] = ['Tap to put them back', 'Or open any of them']
  if (shown) [title, say] = [shown.name, shown.kind]

  return { handProps, cardProps, pocketProps, title, say }
}
