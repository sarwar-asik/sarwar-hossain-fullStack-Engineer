import { useEffect, useRef } from 'react'

/** Keeps a native modal <dialog> in step with React state. The browser traps focus and handles Escape. */
export function useModalDialog(isOpen) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!isOpen || !dialog) return
    dialog.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.documentElement.style.overflow = ''
    }
  }, [isOpen])

  return ref
}

/** For onClick on a <dialog>: a click that lands on the dialog itself is on its backdrop. */
export function closeOnBackdrop(onClose) {
  return (event) => {
    if (event.target === event.currentTarget) onClose()
  }
}
