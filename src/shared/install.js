import { useEffect, useState } from 'react'

/** Chrome's offer to install the site. It comes once per page load, often before anything is on screen. */
let offer = null
const listeners = new Set()
const tellAll = () => listeners.forEach((listener) => listener())

const isInstalled = () => window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault() // the site shows its own button instead of a bar over the page
    offer = event
    tellAll()
  })
  window.addEventListener('appinstalled', () => {
    offer = null
    tellAll()
  })
}

async function install() {
  const current = offer
  offer = null // an offer works once
  current?.prompt()
  await current?.userChoice
  tellAll()
}

/** `install` opens the browser's own dialog. On iPhones there is none, so `isByHand` says to explain the steps. */
export function useInstall() {
  const [state, setState] = useState({ canInstall: false, isByHand: false })
  useEffect(() => {
    const look = () => setState({ canInstall: Boolean(offer) && !isInstalled(), isByHand: isApple() && !isInstalled() })
    listeners.add(look)
    look()
    return () => listeners.delete(look)
  }, [])
  return { ...state, install }
}
