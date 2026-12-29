import { useCallback, useEffect, useRef, useState } from 'react'
import demos from '../data/demos.json'
import { buzz } from './env'

const SLOWEST = Math.max(...demos.speed.bars.map((bar) => bar.ms))

/** Both bars run at their real speed, so the difference is felt rather than read. */
export function useRace() {
  const [run, setRun] = useState('settled')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const race = useCallback(() => {
    clearTimeout(timer.current)
    buzz()
    setRun('ready')
    timer.current = setTimeout(() => setRun('running'), 120)
  }, [])

  const bars = demos.speed.bars.map(({ name, ms }) => ({
    name,
    label: `${ms} ms`,
    style: {
      transform: `scaleX(${run === 'ready' ? 0 : ms / SLOWEST})`,
      transition: run === 'running' ? `transform ${ms}ms linear` : 'none',
    },
  }))
  return { bars, race }
}
