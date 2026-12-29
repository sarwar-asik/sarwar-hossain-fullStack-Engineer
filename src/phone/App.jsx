import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import projects from '../data/projects.json'
import { buzz, whenIdle } from '../shared/env'
import { closeLayer, openLayer, useFocusReturn } from '../shared/layers'
import { useLazyPart } from '../shared/lazyPart'
import { takeShortcut } from '../shared/shortcut'
import { mailLink } from '../shared/useContact'
import About from './About'
import Contact from './Contact'
import Detail from './Detail'
import Home from './Home'
import Photos from './Photos'
import TabBar from './TabBar'
import Work from './Work'
import { chatPart, projectPart } from './parts'
import { useSections } from './useSections'

const WORK = 1
const CONTACT = 4

export default function App() {
  const { pagerRef, current: tab, goTo } = useSections()
  const [isStarted, setIsStarted] = useState(false)
  const [detail, setDetail] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [chat, setChat] = useState({ isMounted: false, isOpen: false })
  const [, ensureProject] = useLazyPart(projectPart)
  const [ChatSheet, ensureChat] = useLazyPart(chatPart)
  const stageRef = useRef(null)
  const baseRef = useRef(null)
  const openerRef = useFocusReturn(isDetailOpen || chat.isOpen)

  // Only Home is in the page the server sends. The other sections join once the phone has a free moment.
  useEffect(() => whenIdle(() => setIsStarted(true)), [])
  const dropDetail = useCallback(() => setDetail(null), [])
  const dropChat = useCallback(() => setChat({ isMounted: false, isOpen: false }), [])

  function goTab(next) {
    buzz()
    if (!isStarted) flushSync(() => setIsStarted(true)) // the sections must be there to scroll to
    goTo(next)
  }

  const openDetail = useCallback((next) => {
    buzz()
    openerRef.current = document.activeElement
    setDetail(next)
    setIsDetailOpen(true)
    openLayer(() => setIsDetailOpen(false))
  }, [openerRef])

  const openProject = useCallback((index) => ensureProject().then(() => openDetail({ kind: 'project', index }), () => {}), [ensureProject, openDetail])

  const ask = useMemo(
    () => ({
      onPointerDown: chatPart.warm,
      onClick(event) {
        buzz()
        openerRef.current = event.currentTarget
        ensureChat().then(
          () => {
            setChat({ isMounted: true, isOpen: true })
            openLayer(() => setChat({ isMounted: true, isOpen: false }))
          },
          () => location.assign(mailLink('A question from your website', 'Hi Sarwar, ')),
        )
      },
    }),
    [ensureChat, openerRef],
  )

  const openShortcut = useRef(null)
  useEffect(() => {
    openShortcut.current = { ask: () => ask.onClick({ currentTarget: null }), work: () => goTab(WORK), contact: () => goTab(CONTACT) }
  })
  useEffect(() => openShortcut.current[takeShortcut()]?.(), [])

  const screens = [
    ['Home', 'screen home', <Home key="home" onHello={() => goTab(CONTACT)} />],
    ['Work', 'screen', <Work key="work" isShown={tab === 1} onChallenge={(id) => openDetail({ kind: 'challenge', id })} onProject={openProject} />],
    ['About', 'screen', <About key="about" isShown={tab === 2} />],
    ['Photos', 'screen photos', <Photos key="photos" isNear={tab >= 2} />],
    ['Contact', 'screen contact', <Contact key="contact" />],
  ]

  return (
    <>
      <div className="stage" ref={stageRef} inert={chat.isOpen}>
        <div className="base" ref={baseRef} inert={isDetailOpen}>
          <main className="pager" ref={pagerRef}>
            {screens.map(([label, className, content], i) => (
              <section key={label} className={className} aria-label={label}>
                {(i === 0 || isStarted) && content}
              </section>
            ))}
          </main>
          <TabBar tab={tab} onTab={goTab} onAsk={ask} />
        </div>
        {detail && (
          <Detail
            detail={detail}
            isOpen={isDetailOpen}
            baseRef={baseRef}
            onBack={closeLayer}
            onNext={() => setDetail({ kind: 'project', index: (detail.index + 1) % projects.length })}
            onGone={dropDetail}
          />
        )}
      </div>
      {chat.isMounted && ChatSheet && <ChatSheet isOpen={chat.isOpen} stageRef={stageRef} onClose={closeLayer} onGone={dropChat} />}
    </>
  )
}
