import { useCallback, useState } from 'react'
import photos from '../../data/gallery.json'
import profile from '../../data/profile.json'
import PhotoRow from '../ui/PhotoRow'
import PhotoViewer from '../ui/PhotoViewer'

const urls = import.meta.glob('../../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' })
const gallery = photos.map((photo, index) => ({ ...photo, index, src: urls[`../../assets/photos/${photo.file}`] }))
const middle = Math.ceil(gallery.length / 2)
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function About() {
  const [openIndex, setOpenIndex] = useState(null)
  const [isMoving, setIsMoving] = useState(() => !prefersStill())
  const isPlaying = isMoving && openIndex === null
  const close = useCallback(() => setOpenIndex(null), [])

  return (
    <section id="about" aria-labelledby="about-heading" className="binding">
      <div className="bound pt-20 lg:pt-28">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
          <h2 id="about-heading" className="type-heading max-w-[10ch]">Why the red cover?</h2>
          <div className="mt-6 max-w-[62ch] space-y-4 lg:mt-2 lg:text-xl">
            <p>
              Shops in Bangladesh keep a <em>hal khata</em> (<span lang="bn">হালখাতা</span>): a ledger bound in red cloth,
              opened fresh each Bengali new year. Debts are settled, sweets are shared, and everyone agrees on what the book says.
            </p>
            <p>
              Most of my work is a version of that book. Somebody paid, somebody was promised a call, and the record has to be
              right even when the network, the gateway or a server was not.
            </p>
            <p>
              I live in Dhaka and speak {profile.languages.join(' and ')}. Alongside work I’m on the {profile.education}.
              Lately I have been learning Go and the maths behind machine learning.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:mt-24">
          <h3 className="type-title">People, tea and the odd balloon</h3>
          <button type="button" className="btn btn-ink" onClick={() => setIsMoving((moving) => !moving)}>
            {isMoving ? 'Pause photos' : 'Play photos'}
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-5 lg:mt-8 lg:space-y-7">
        <PhotoRow
          photos={gallery.slice(0, middle)}
          label="Photos, first row"
          direction={1}
          isPlaying={isPlaying}
          imageClass="h-44 lg:h-64"
          onOpen={setOpenIndex}
        />
        <PhotoRow
          photos={gallery.slice(middle)}
          label="Photos, second row"
          direction={-1}
          isPlaying={isPlaying}
          imageClass="h-56 lg:h-80"
          onOpen={setOpenIndex}
        />
      </div>
      <div className="h-14 lg:h-20" />

      <PhotoViewer photos={gallery} index={openIndex} onChange={setOpenIndex} onClose={close} />
    </section>
  )
}
