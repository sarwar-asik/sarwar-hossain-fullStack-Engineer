import { useCallback, useState } from 'react'

/** A piece of the page that is downloaded shortly before it is needed. */
export function lazyPart(importer) {
  let promise = null
  const part = {
    Component: null,
    load() {
      promise ??= importer().then(
        (module) => (part.Component = module.default),
        (error) => {
          promise = null // offline or a dropped connection: let the next tap try again
          throw error
        },
      )
      return promise
    },
    /** Starts the download without caring whether it works. */
    warm() {
      part.load().catch(() => {})
    },
  }
  return part
}

/** Gives the component once it has arrived, and a function that resolves when it is ready to render. */
export function useLazyPart(part) {
  const [, setReady] = useState(Boolean(part.Component))
  const ensure = useCallback(() => part.load().then(() => setReady(true)), [part])
  return [part.Component, ensure]
}
