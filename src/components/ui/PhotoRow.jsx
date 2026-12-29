import { useAutoScroll } from '../../hooks/useAutoScroll'

/** One drifting row of photos. The second copy only makes the loop seamless, so it is hidden from assistive tech. */
export default function PhotoRow({ photos, label, direction, isPlaying, imageClass, onOpen }) {
  const ref = useAutoScroll({ isPlaying, direction })

  return (
    <ul ref={ref} className="photo-row flex gap-3 overflow-x-auto lg:gap-5" aria-label={label}>
      {[false, true].flatMap((isCopy) =>
        photos.map((photo) => (
          <li key={`${photo.file}-${isCopy}`} className="shrink-0" aria-hidden={isCopy || undefined}>
            <button type="button" tabIndex={isCopy ? -1 : undefined} onClick={() => onOpen(photo.index)} className="block text-left">
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
                className={`w-auto max-w-none rounded-lg bg-line ${imageClass}`}
              />
              <span className="type-small mt-2 block">{photo.caption}</span>
            </button>
          </li>
        )),
      )}
    </ul>
  )
}
