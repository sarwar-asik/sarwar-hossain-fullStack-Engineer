import { useEffect, useRef } from 'react'
import gallery from '../data/gallery.json'
import images from '../data/images.json'
import { useLazyPart } from '../shared/lazyPart'
import { usePhotoSearch } from '../shared/usePhotoSearch'
import { cloudPart } from './parts'

const SIZES = { small: '260px', open: '700px', icon: 26 }

export default function Photos({ onCloudVisible }) {
  const search = usePhotoSearch()
  const stageRef = useRef(null)
  const [PhotoCloud, ensureCloud] = useLazyPart(cloudPart)
  useEffect(() => onCloudVisible(stageRef.current), [onCloudVisible])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        ensureCloud().then(
          () => observer.disconnect(),
          () => {}, // offline before the first visit to this part: try again when it is next in view
        )
      },
      { rootMargin: '600px' },
    )
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [ensureCloud])

  return (
    <section className="life">
      <div className="life-head">
        <h2 className="big">Search my life</h2>
        <div className="finder">
          <div className="finder-box">
            <label className="vh" htmlFor="word">
              Search my photos
            </label>
            <input
              id="word"
              className="say"
              type="text"
              maxLength={40}
              autoComplete="off"
              placeholder="Type a word: tea"
              value={search.word}
              onInput={(event) => search.search(event.currentTarget.value)}
              onKeyDown={(event) => event.key === 'Escape' && search.clear()}
            />
            {search.isBusy && (
              <button type="button" className="btn quiet" onClick={search.clear}>
                All
              </button>
            )}
          </div>
          {search.suggestions.map(({ text, isOn, pick }) => (
            <button key={text} type="button" className="btn" aria-pressed={isOn} onClick={pick}>
              {text}
            </button>
          ))}
        </div>
        <p className="found" aria-live="polite">
          {search.message}
        </p>
      </div>
      <div className="stagebox" ref={stageRef}>
        {PhotoCloud && <PhotoCloud search={search} sizes={SIZES} />}
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<div class="album">${gallery.photos
              .map(({ image, alt, caption }) => {
                const { width, height, widths, hash } = images[image]
                return `<figure><img loading="lazy" src="/img/${image}-${widths[1]}.${hash}.webp" width="${width}" height="${height}" alt="${alt}"><figcaption>${caption}</figcaption></figure>`
              })
              .join('')}</div>`,
          }}
        />
      </div>
    </section>
  )
}
