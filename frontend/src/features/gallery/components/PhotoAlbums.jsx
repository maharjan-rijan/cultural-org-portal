import { useState } from 'react'
import Lightbox from '@/components/common/Lightbox'
import PictureSlot from '@/components/common/PictureSlot'
import { photosFor } from '@/features/gallery/galleryData'

export default function PhotoAlbums({ albums }) {
  const [active, setActive] = useState(null) // album being viewed
  const [index, setIndex] = useState(0)

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => { setActive(a); setIndex(0) }}
              className="group flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface text-left transition hover:-translate-y-1 hover:shadow-xl">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <PictureSlot src={a.cover} alt="" label="Album cover" />
              </div>
              <div className="p-5">
                <h3 className="font-head text-lg font-bold leading-snug">{a.title}</h3>
                <p className="text-sm text-muted">{a.date}{a.count ? ` · ${a.count} photo${a.count === 1 ? '' : 's'}` : ''}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {active && (
        <Lightbox open onClose={() => setActive(null)} title={active.title}
          photos={active.photos ?? photosFor(active)} index={index} onIndexChange={setIndex} />
      )}
    </>
  )
}
