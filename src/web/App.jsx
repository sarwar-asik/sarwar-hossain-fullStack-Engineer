import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import projects from '../data/projects.json'
import Orb from '../shared/Orb'
import { holdPage } from '../shared/holdPage'
import { closeLayer, openLayer, useFocusReturn } from '../shared/layers'
import { useLazyPart } from '../shared/lazyPart'
import { mailLink } from '../shared/useContact'
import Challenges from './Challenges'
import Contact from './Contact'
import Experience from './Experience'
import Hero from './Hero'
import Photos from './Photos'
import Projects from './Projects'
import Skills from './Skills'
import { chatPart, projectPart } from './parts'
import { useCardMorph } from './useCardMorph'

/** Tells whether any of the watched elements is on screen, or inside `rootMargin` around it. */
function useAnyVisible(rootMargin = '0px') {
  const [isAnyVisible, setIsAnyVisible] = useState(true)
  const seen = useRef(new Set())
  const observer = useRef(null)

  const watch = useCallback((element) => {
    observer.current ??= new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => seen.current[isIntersecting ? 'add' : 'delete'](target))
      setIsAnyVisible(seen.current.size > 0)
    }, { rootMargin })
    observer.current.observe(element)
    return () => observer.current.unobserve(element)
  }, [rootMargin])
  return [isAnyVisible, watch]
}

export default function App() {
  const rootRef = useRef(null)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [open, setOpen] = useState({ index: -1, isMorphing: false })
  // The floating button waits until the hero's box has gone off the top, and makes room for the pocket, the photos and contact
  const [isBoxAhead, watchBox] = useAnyVisible('0px 0px 99999px')
  const [isBusyHere, watch] = useAnyVisible()
  const isDockHidden = isBoxAhead || isBusyHere
  const [ChatDialog, ensureChat] = useLazyPart(chatPart)
  const [ProjectPage, ensureProject] = useLazyPart(projectPart)
  const morph = useCardMorph(rootRef)
  const isCovered = isChatOpen || open.index >= 0
  const openerRef = useFocusReturn(isCovered)

  useEffect(() => holdPage(isCovered), [isCovered])

  const ask = useMemo(
    () => ({
      onPointerEnter: chatPart.warm,
      onFocus: chatPart.warm,
      onClick(event) {
        openerRef.current = event.currentTarget
        ensureChat().then(
          () => {
            setIsChatOpen(true)
            openLayer(() => setIsChatOpen(false))
          },
          () => location.assign(mailLink('A question from your website', 'Hi Sarwar, ')),
        )
      },
    }),
    [ensureChat, openerRef],
  )

  const openProject = useCallback(
    (index) => {
      openerRef.current = document.activeElement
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
        <Hero onAsk={ask} onAskVisible={watchBox} />
        <Challenges />
        <Experience />
        <Projects onOpen={openProject} onNear={projectPart.warm} onPocketVisible={watch} />
        <Skills />
        <Photos onCloudVisible={watch} />
        <Contact onAsk={ask} onEndVisible={watch} />
        <div className={isDockHidden ? 'dock' : 'dock is-shown'}>
          <button type="button" aria-haspopup="dialog" {...ask}>
            <Orb size="44px" />
            Ask my AI
          </button>
        </div>
      </main>
      {ProjectPage && open.index >= 0 && (
        <ProjectPage
          index={open.index}
          isMorphing={open.isMorphing}
          onClose={closeLayer}
          onNext={() => setOpen({ index: (open.index + 1) % projects.length, isMorphing: false })}
        />
      )}
      {ChatDialog && isChatOpen && <ChatDialog onClose={closeLayer} />}
    </div>
  )
}
