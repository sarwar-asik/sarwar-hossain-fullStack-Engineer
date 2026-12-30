import { useEffect } from 'react'
import { useLazyPart } from '../shared/lazyPart'
import { usePhotoSearch } from '../shared/usePhotoSearch'
import { cloudPart } from './parts'

const SIZES = { small: '124px', open: '92vw', icon: 22 }

export default function Photos({ isNear }) {
  const search = usePhotoSearch()
  const [PhotoCloud, ensureCloud] = useLazyPart(cloudPart)
  useEffect(() => {
    if (isNear) ensureCloud().catch(() => {}) // offline before the first visit: the next visit tries again
  }, [isNear, ensureCloud])

  return (
    <>
      <h2 className="title">Search my life</h2>
      <p className="lead">Photos of my work, my team and my friends.</p>
      <div className="search" data-own-gesture>
        <label className="vh" htmlFor="phone-word">
          Search my photos
        </label>
        <input
          id="phone-word"
          className="say"
          type="text"
          maxLength={40}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Type a word: tea"
          value={search.word}
          onInput={(event) => search.search(event.currentTarget.value)}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        />
        {search.isBusy && (
          <button type="button" className="press" onClick={search.clear}>
            All
          </button>
        )}
      </div>
      <div className="chips" data-own-gesture>
        {search.suggestions.map(({ text, isOn, pick }) => (
          <button key={text} type="button" className="press" aria-pressed={isOn} onClick={pick}>
            {text}
          </button>
        ))}
      </div>
      <p className="found" aria-live="polite">
        {search.message}
      </p>
      <div className="cloud">{PhotoCloud && <PhotoCloud search={search} sizes={SIZES} />}</div>
    </>
  )
}
