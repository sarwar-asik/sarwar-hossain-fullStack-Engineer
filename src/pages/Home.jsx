import { useCallback, useEffect, useState } from 'react'
import AskButton from '../components/assistant/AskButton'
import AskDialog from '../components/assistant/AskDialog'
import SiteNav from '../components/layout/SiteNav'
import About from '../components/sections/About'
import Contact from '../components/sections/Contact'
import Cover from '../components/sections/Cover'
import Experience from '../components/sections/Experience'
import Problems from '../components/sections/Problems'
import Projects from '../components/sections/Projects'
import Tools from '../components/sections/Tools'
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
      <a href="#problems" className="btn btn-brand sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50">
        Skip to content
      </a>
      <SiteNav theme={theme} onToggleTheme={toggle} />
      <main>
        <Cover theme={theme} onToggleTheme={toggle} />
        <Problems />
        <Experience />
        <Projects />
        <Tools />
        <About />
        <Contact />
        <AskButton onClick={openAsk} />
      </main>
      <AskDialog isOpen={isAsking} onClose={closeAsk} />
    </>
  )
}
