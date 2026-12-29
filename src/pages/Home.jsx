import { useCallback, useEffect, useState } from 'react'
import AskDialog from '../components/assistant/AskDialog'
import SiteNav from '../components/layout/SiteNav'
import About from '../components/sections/About'
import Contact from '../components/sections/Contact'
import Cover from '../components/sections/Cover'
import Projects from '../components/sections/Projects'
import SeatLedger from '../components/sections/SeatLedger'
import Tools from '../components/sections/Tools'
import Work from '../components/sections/Work'
import { useTheme } from '../hooks/useTheme'
import { useVisitPing } from '../hooks/useVisitPing'

export default function Home() {
  const { theme, toggle } = useTheme()
  const [isAsking, setIsAsking] = useState(false)
  const openAsk = useCallback(() => setIsAsking(true), [])
  const closeAsk = useCallback(() => setIsAsking(false), [])
  useVisitPing()

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsAsking(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <a href="#ledger" className="btn btn-paper sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50">
        Skip to content
      </a>
      <SiteNav theme={theme} onToggleTheme={toggle} onAsk={openAsk} />
      <main>
        <Cover theme={theme} onToggleTheme={toggle} />
        <div className="on-page">
          <SeatLedger />
          <Work />
          <Projects />
          <Tools />
          <About />
        </div>
        <Contact onAsk={openAsk} />
      </main>
      <AskDialog isOpen={isAsking} onClose={closeAsk} />
    </>
  )
}
