import { useMemo, useState } from 'react'
import gallery from '../data/gallery.json'
import { buzz } from './env'
import { describeSearch, findPhotos } from './photoSearch'

export function usePhotoSearch() {
  const [word, setWord] = useState('')
  const [focus, setFocus] = useState(-1)
  const found = useMemo(() => findPhotos(word), [word])

  function search(text) {
    setWord(text)
    setFocus(-1)
  }

  function toggleFocus(index) {
    buzz()
    setFocus(focus === index ? -1 : index)
  }

  function step(by) {
    const set = found?.length ? found : gallery.photos.map((_, i) => i)
    setFocus(set[(set.indexOf(focus) + by + set.length) % set.length])
  }

  const typed = word.trim().toLowerCase()
  return {
    word,
    focus,
    found,
    search,
    toggleFocus,
    step,
    clear: () => search(''),
    isBusy: focus >= 0 || typed !== '',
    message: describeSearch(word, found, focus),
    suggestions: gallery.words.map((text) => ({
      text,
      isOn: text === typed,
      pick() {
        buzz()
        search(text === typed ? '' : text)
      },
    })),
  }
}
