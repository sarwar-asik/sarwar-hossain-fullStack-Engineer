import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import projects from '../data/projects.json'
import Icon from '../shared/Icon'
import Orb from '../shared/Orb'
import { holdPage } from '../shared/holdPage'
import { closeLayer, isOnTop, openLayer, useFocusReturn } from '../shared/layers'
import { useLazyPart } from '../shared/lazyPart'
import { takeShortcut } from '../shared/shortcut'
import { mailLink } from '../shared/useContact'
import Challenges from './Challenges'
import Contact from './Contact'
import Experience from './Experience'
import Hero from './Hero'
import JobMatch from './JobMatch'
import Photos from './Photos'
import Projects from './Projects'
import Skills from './Skills'
import { chatPart, matchPart, projectPart } from './parts'
import { useCardMorph } from './useCardMorph'

/** Tells whether an element is on screen, or inside `rootMargin` around it. */
function useIsVisible(rootMargin = '0px') {
  const [isVisible, setIsVisible] = useState(true)
  const watch = useCallback(
    (element) => {
      const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { rootMargin })
      observer.observe(element)
      return () => observer.disconnect()
    },
    [rootMargin],
  )
  return [isVisible, watch]
}

export default function App() {
  const rootRef = useRef(null)
  const chatOpenerRef = useRef(null)
  const [chat, setChat] = useState({ isMounted: false, isOpen: false })
  const [open, setOpen] = useState({ index: -1, isMorphing: false })
  const [match, setMatch] = useState(null)
  const afterMatchRef = useRef(null)
  // The corner button shows between the page's own two chat buttons. The margin makes the first one count until it leaves through the top.
  const [isBoxAhead, watchBox] = useIsVisible('0px 0px 99999px')
  const [isCardVisible, watchCard] = useIsVisible()
  const isLauncherShown = chat.isOpen || !(isBoxAhead || isCardVisible)
  const [ChatPanel, ensureChat] = useLazyPart(chatPart)
  const [ProjectPage, ensureProject] = useLazyPart(projectPart)
  const [MatchPage, ensureMatch] = useLazyPart(matchPart)
  const morph = useCardMorph(rootRef)
  const isCovered = open.index >= 0 || Boolean(match)
  const openerRef = useFocusReturn(isCovered)

  useEffect(() => holdPage(isCovered), [isCovered])

  const closeChat = useCallback(() => {
    const hadFocus = document.activeElement?.closest('#chat, .launcher')
    setChat((now) => ({ ...now, isOpen: false }))
    if (hadFocus) chatOpenerRef.current?.focus({ preventScroll: true })
  }, [])

  const ask = useMemo(
    () => ({
      onPointerEnter: chatPart.warm,
      onFocus: chatPart.warm,
      onClick(event) {
        chatOpenerRef.current = event.currentTarget
        ensureChat().then(
          () => setChat((now) => ({ ...now, isMounted: true, isOpen: true })),
          () => location.assign(mailLink('A question from your website', 'Hi Sarwar, ')),
        )
      },
    }),
    [ensureChat],
  )

  const closeMatch = useCallback(() => {
    setMatch(null)
    afterMatchRef.current?.()
    afterMatchRef.current = null
  }, [])

  /** Opens the job match. A text, or the example, is read at once. */
  const openMatch = useCallback(
    (start = '', isExample = false) => {
      const opener = document.activeElement
      ensureMatch().then(
        () => {
          if (isOnTop(closeMatch)) return // a second tap while the code was on its way
          // A button inside the chat is gone when the match closes, so focus goes back to the one that opened the chat
          openerRef.current = opener?.closest('#chat') ? chatOpenerRef.current : opener
          setChat((now) => ({ ...now, isOpen: false }))
          setMatch({ start, isExample })
          openLayer(closeMatch)
        },
        () => location.assign(mailLink('We have a job for you', 'Hi Sarwar, ')),
      )
    },
    [ensureMatch, closeMatch, openerRef],
  )

  /** From the result to the chat, with a question ready in the box. */
  const askAbout = useCallback(
    (question) => {
      ensureChat().then(
        () => {
          if (!isOnTop(closeMatch)) return // closed while the code was on its way
          chatOpenerRef.current = openerRef.current
          openerRef.current = null // the chat takes the focus
          afterMatchRef.current = () => setChat({ isMounted: true, isOpen: true, draft: { text: question } })
          closeLayer()
        },
        () => location.assign(mailLink('A question from your website', question)),
      )
    },
    [ensureChat, closeMatch, openerRef],
  )

  const askRef = useRef(ask)
  useEffect(() => {
    const go = takeShortcut()
    if (go === 'ask') askRef.current.onClick({ currentTarget: null })
    else if (go) rootRef.current.querySelector(go === 'work' ? '#challenges' : '#contact')?.scrollIntoView()
  }, [])

  const openProject = useCallback(
    (index) => {
      openerRef.current = document.activeElement
      setChat((now) => ({ ...now, isOpen: false }))
      const { id } = projects[index]
      ensureProject().then(() => {
        morph(id, true, (isMorphing) => setOpen({ index, isMorphing }))
        openLayer(() => {
          const shown = document.querySelector('#web .pp')?.dataset.shows ?? id
          morph(shown, false, () => setOpen({ index: -1, isMorphing: false }))
        })
      }, () => {})
    },
    [ensureProject, morph, openerRef],
  )

  return (
    <div
      ref={rootRef}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return
        const { style } = rootRef.current
        style.setProperty('--lx', `${((event.clientX / window.innerWidth) * 2 - 1) * 60}%`)
        style.setProperty('--ly', `${(Math.min(2, event.clientY / 450) - 1) * 28}%`)
      }}
    >
      <main inert={isCovered}>
        <a className="btn skip" href="#challenges">
          Skip to content
        </a>
        <Hero onAsk={ask} onAskVisible={watchBox} onMatch={() => openMatch()} onMatchNear={matchPart.warm} />
        <Challenges />
        <Experience />
        <Projects onOpen={openProject} onNear={projectPart.warm} />
        <JobMatch onJob={openMatch} onExample={() => openMatch('', true)} onNear={matchPart.warm} />
        <Skills />
        <Photos />
        <Contact onAsk={ask} onAskVisible={watchCard} />
      </main>
      <div inert={isCovered}>
        {ChatPanel && chat.isMounted && <ChatPanel isOpen={chat.isOpen} draft={chat.draft} onClose={closeChat} onMatch={openMatch} />}
        <button
          type="button"
          className={isLauncherShown ? 'launcher is-shown' : 'launcher'}
          aria-expanded={chat.isOpen}
          aria-controls="chat"
          {...ask}
          onClick={chat.isOpen ? closeChat : ask.onClick}
        >
          {chat.isOpen ? (
            <span className="cross">
              <Icon name="close" />
            </span>
          ) : (
            <Orb size="44px" />
          )}
          {chat.isOpen ? 'Close' : 'Ask my AI'}
        </button>
      </div>
      {MatchPage && match && <MatchPage {...match} onClose={closeLayer} onAsk={askAbout} />}
      {ProjectPage && open.index >= 0 && (
        <ProjectPage
          index={open.index}
          isMorphing={open.isMorphing}
          onClose={closeLayer}
          onNext={() => setOpen({ index: (open.index + 1) % projects.length, isMorphing: false })}
        />
      )}
    </div>
  )
}
