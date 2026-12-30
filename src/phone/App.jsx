import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import projects from '../data/projects.json'
import { buzz, whenIdle } from '../shared/env'
import { closeLayer, isOnTop, openLayer, swapLayer, useFocusReturn } from '../shared/layers'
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
import { chatPart, matchPart, projectPart } from './parts'
import { useSections } from './useSections'

const WORK = 1
const CONTACT = 4

export default function App() {
  const { pagerRef, current: tab, goTo } = useSections()
  const [isStarted, setIsStarted] = useState(false)
  const [detail, setDetail] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [chat, setChat] = useState({ isMounted: false, isOpen: false })
  const [match, setMatch] = useState(null)
  const [, ensureProject] = useLazyPart(projectPart)
  const [ChatSheet, ensureChat] = useLazyPart(chatPart)
  const [MatchPage, ensureMatch] = useLazyPart(matchPart)
  const stageRef = useRef(null)
  const baseRef = useRef(null)
  const openerRef = useFocusReturn(isDetailOpen || chat.isOpen || Boolean(match))

  // Only Home is in the page the server sends. The other sections join once the phone has a free moment.
  useEffect(() => whenIdle(() => setIsStarted(true)), [])
  const dropDetail = useCallback(() => setDetail(null), [])
  const dropChat = useCallback(() => setChat({ isMounted: false, isOpen: false }), [])
  const closeChat = useCallback(() => setChat((now) => ({ ...now, isOpen: false })), [])
  const closeMatch = useCallback(() => setMatch(null), [])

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
            openLayer(closeChat)
          },
          () => location.assign(mailLink('A question from your website', 'Hi Sarwar, ')),
        )
      },
    }),
    [ensureChat, closeChat, openerRef],
  )

  function openMatch(event) {
    buzz()
    openerRef.current = event.currentTarget
    ensureMatch().then(
      () => {
        if (isOnTop(closeMatch)) return // a second tap while the code was on its way
        setMatch({ start: '' })
        openLayer(closeMatch)
      },
      () => location.assign(mailLink('We have a job for you', 'Hi Sarwar, ')),
    )
  }

  /** From the chat to the match and back, in one step of the browser history. */
  function matchFromChat(start = '') {
    buzz()
    ensureMatch().then(
      () => {
        if (!isOnTop(closeChat)) return // closed while the code was on its way
        swapLayer(closeChat, closeMatch)
        setMatch({ start })
      },
      () => location.assign(mailLink('We have a job for you', 'Hi Sarwar, ')),
    )
  }

  function chatFromMatch(question) {
    buzz()
    ensureChat().then(
      () => {
        if (!isOnTop(closeMatch)) return
        swapLayer(closeMatch, closeChat)
        setChat({ isMounted: true, isOpen: true, draft: { text: question } })
      },
      () => location.assign(mailLink('A question from your website', question)),
    )
  }

  const openShortcut = useRef(null)
  useEffect(() => {
    openShortcut.current = { ask: () => ask.onClick({ currentTarget: null }), work: () => goTab(WORK), contact: () => goTab(CONTACT) }
  })
  useEffect(() => openShortcut.current[takeShortcut()]?.(), [])

  const screens = [
    ['Home', 'screen home', <Home key="home" onHello={() => goTab(CONTACT)} onMatch={openMatch} />],
    ['Work', 'screen', <Work key="work" isShown={tab === 1} onChallenge={(id) => openDetail({ kind: 'challenge', id })} onProject={openProject} />],
    ['About', 'screen', <About key="about" isShown={tab === 2} />],
    ['Photos', 'screen photos', <Photos key="photos" isNear={tab >= 2} />],
    ['Contact', 'screen contact', <Contact key="contact" />],
  ]

  return (
    <>
      <div className="stage" ref={stageRef} inert={chat.isOpen || Boolean(match)}>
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
      {chat.isMounted && ChatSheet && <ChatSheet isOpen={chat.isOpen} draft={chat.draft} stageRef={stageRef} onClose={closeLayer} onGone={dropChat} onMatch={matchFromChat} />}
      {match && MatchPage && <MatchPage start={match.start} onClose={closeLayer} onAsk={chatFromMatch} />}
    </>
  )
}
