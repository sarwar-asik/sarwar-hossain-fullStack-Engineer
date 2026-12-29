import { closeOnBackdrop, useModalDialog } from '../../hooks/useModalDialog'

export default function PhotoViewer({ photos, index, onChange, onClose }) {
  const isOpen = index !== null
  const ref = useModalDialog(isOpen)
  const photo = isOpen ? photos[index] : null

  function step(offset) {
    onChange((index + offset + photos.length) % photos.length)
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft') step(-1)
    if (event.key === 'ArrowRight') step(1)
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={closeOnBackdrop(onClose)}
      aria-label="Photo viewer"
      className="m-auto w-[calc(100vw-1.5rem)] max-w-4xl rounded-xl bg-sheet text-ink"
    >
      {photo && (
        <div className="p-3">
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} className="mx-auto max-h-[68dvh] w-auto object-contain" />
          <p className="mt-3 flex justify-between gap-4" aria-live="polite">
            <span className="font-semibold">{photo.caption}</span>
            <span className="tabular text-ink-soft">{index + 1} of {photos.length}</span>
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button type="button" className="btn btn-ink" onClick={() => step(-1)}>Previous</button>
            <button type="button" className="btn btn-ink" onClick={() => step(1)}>Next</button>
            <button type="button" className="btn btn-brand" onClick={onClose}>Close</button>
          </div>
        </div>
      )}
    </dialog>
  )
}
