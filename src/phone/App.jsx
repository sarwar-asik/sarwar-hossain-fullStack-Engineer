import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import projects from '../data/projects.json'
import { buzz, whenIdle } from '../shared/env'
import { closeLayer, openLayer } from '../shared/layers'
import { useLazyPart } from '../shared/lazyPart'
import { mailLink } from '../shared/useContact'
import About from './About'
import Detail from './Detail'
import Home from './Home'
import Photos from './Photos'
import TabBar from './TabBar'
import Work from './Work'
import { chatPart, projectPart } from './parts'
import { slide } from './slide'
import { usePan } from './usePan'

const LAST_TAB = 3

export default function App() {
  const [tab, setTab] = useState(0)
  const [isStarted, setIsStarted] = useState(false)
  const [detail, setDetail] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [chat, setChat] = useState({ isMounted: false, isOpen: false })
  const [, ensureProject] = useLazyPart(projectPart)
  const [ChatSheet, ensureChat] = useLazyPart(chatPart)
  const stageRef = useRef(null)
  const baseRef = useRef(null)
  const tabsRef = useRef(null)
  const opener = useRef(null)

  // Only Home is in the page the server sends. The other tabs join once the phone has a free moment.
  useEffect(() => whenIdle(() => setIsStarted(true)), [])
  const dropDetail = useCallback(() => setDetail(null), [])
  const dropChat = useCallback(() => setChat({ isMounted: false, isOpen: false }), [])

  const placeTabs = (index, distance, isGliding) => slide(tabsRef.current, `translateX(calc(${-25 * index}% + ${distance}px))`, isGliding)

  function goTab(next) {
    buzz()
    if (next === tab) tabsRef.current.children[next].scrollTo({ top: 0, behavior: 'smooth' })
    placeTabs(next, 0, true)
    setTab(next)
  }

  const pan = usePan({
    axis: 'x',
    ignore: '[data-own-gesture]',
    onMove(distance) {
      const isAtEdge = (tab === 0 && distance > 0) || (tab === LAST_TAB && distance < 0)
      placeTabs(tab, distance * (isAtEdge ? 0.28 : 1), false)
    },
    onEnd(distance, speed) {
      const width = tabsRef.current.parentElement.clientWidth
      let step = 0
      if (distance < -width * 0.28 || speed < -0.45) step = 1
      else if (distance > width * 0.28 || speed > 0.45) step = -1
      const next = Math.max(0, Math.min(LAST_TAB, tab + step))
      if (next === tab) placeTabs(tab, 0, true)
      else goTab(next)
    },
  })

  const returnFocus = () => requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))

  const openDetail = useCallback((next) => {
    buzz()
    opener.current = document.activeElement
    setDetail(next)
    setIsDetailOpen(true)
    openLayer(() => {
      setIsDetailOpen(false)
      returnFocus()
    })
  }, [])

  const openProject = useCallback((index) => ensureProject().then(() => openDetail({ kind: 'project', index }), () => {}), [ensureProject, openDetail])

  const ask = useMemo(
    () => ({
      onPointerDown: chatPart.warm,
      onClick(event) {
        buzz()
        opener.current = event.currentTarget
        ensureChat().then(
          () => {
            setChat({ isMounted: true, isOpen: true })
            openLayer(() => {
              setChat({ isMounted: true, isOpen: false })
              returnFocus()
            })
          },
          () => location.assign(mailLink('A question from your website', 'Hi Sarwar, ')),
        )
      },
    }),
    [ensureChat],
  )

  const screens = [
    ['Home', 'screen home', <Home key="home" onHello={() => openDetail({ kind: 'contact' })} />],
    ['Work', 'screen', <Work key="work" isShown={tab === 1} onChallenge={(id) => openDetail({ kind: 'challenge', id })} onProject={openProject} />],
    ['About', 'screen', <About key="about" isShown={tab === 2} />],
    ['Photos', 'screen photos', <Photos key="photos" isShown={tab === 3} />],
  ]

  return (
    <>
      <div className="stage" ref={stageRef} inert={chat.isOpen}>
        <div className="base" ref={baseRef} inert={isDetailOpen}>
          <main className="pager" {...pan}>
            <div className="tabs" ref={tabsRef}>
              {screens.map(([label, className, content], i) => (
                <section key={label} className={className} aria-label={label} inert={i !== tab}>
                  {(i === 0 || i === tab || isStarted) && content}
                </section>
              ))}
            </div>
          </main>
          <TabBar tab={tab} onTab={goTab} onAsk={ask} />
        </div>
        {detail && (
          <Detail
            detail={detail}
            isOpen={isDetailOpen}
            baseRef={baseRef}
            backTo={tab === 0 ? 'Home' : 'Work'}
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
