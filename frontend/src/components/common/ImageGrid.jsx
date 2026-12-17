import { useState } from 'react'
import Lightbox from '@/components/common/Lightbox'

/** A grid of pictures that opens in the lightbox. images: [{ id, url, caption }]. */
export default function ImageGrid({ images = [], title = 'Photos', className = '' }) {
  const [index, setIndex] = useState(null)
  if (!images.length) return null
  const photos = images.map((im) => ({ id: im.id, src: im.url, alt: im.caption || title }))
  return (
    <>
      <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 ${className}`}>
        {images.map((im, i) => (
          <li key={im.id}>
            <button type="button" onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1} of ${images.length}`}
              className="block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line">
              <img src={im.url} alt={im.caption || ''} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {index !== null && <Lightbox open onClose={() => setIndex(null)} title={title} photos={photos} index={index} onIndexChange={setIndex} />}
    </>
  )
}
