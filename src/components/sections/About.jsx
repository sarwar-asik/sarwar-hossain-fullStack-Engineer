import { useCallback, useState } from 'react'
import photos from '../../data/gallery.json'
import profile from '../../data/profile.json'
import PhotoViewer from '../ui/PhotoViewer'

const urls = import.meta.glob('../../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' })
const gallery = photos.map((photo) => ({ ...photo, src: urls[`../../assets/photos/${photo.file}`] }))

export default function About() {
  const [openIndex, setOpenIndex] = useState(null)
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

        <h3 className="type-title mt-16 lg:mt-24">People, tea and the odd balloon</h3>
      </div>

      <ul
        className="photo-strip mt-6 flex snap-x gap-3 overflow-x-auto pb-6 pr-5 lg:mt-8 lg:gap-5"
        aria-label="Photos"
      >
        {gallery.map((photo, index) => (
          <li key={photo.file} className="shrink-0 snap-start">
            <button type="button" onClick={() => setOpenIndex(index)} className="block text-left">
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
                className="h-64 w-auto bg-ruling lg:h-96"
              />
              <span className="type-small mt-2 block">{photo.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="h-14 lg:h-20" />

      <PhotoViewer photos={gallery} index={openIndex} onChange={setOpenIndex} onClose={close} />
    </section>
  )
}
