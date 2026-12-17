import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import PictureSlot from '@/components/common/PictureSlot'
import Lightbox from '@/components/common/Lightbox'
import { htmlToText } from '@/utils/sanitizeHtml'
import { contentApi } from '@/api/content'

/** Main picture first, then the extra pictures. */
const photosOf = (i) => [i.image, ...(i.images ?? []).map((x) => x.url)].filter(Boolean).map((src, n) => ({ id: `${i.id}-${n}`, src, alt: i.title }))

/** Culture pages written in the dashboard (Culture). The card shows the main picture; clicking it opens a slider of all pictures. */
export default function CultureArticles() {
  const list = useQuery({ queryKey: ['content', 'culture', 'public'], queryFn: () => contentApi.list('culture', { per_page: 12 }) })
  const [open, setOpen] = useState(null) // the item being viewed
  const [index, setIndex] = useState(0)
  const items = list.data?.data ?? []
  if (!items.length) return null
  const photos = open ? photosOf(open) : []

  return (
    <Section id="articles" innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="लेख · Articles" title="From our culture desk" />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => {
          const n = photosOf(i).length
          return (
            <li key={i.id}>
              <button type="button" onClick={() => { setOpen(i); setIndex(0) }} aria-haspopup="dialog"
                aria-label={n ? `${i.title}: view ${n} photo${n === 1 ? '' : 's'}` : i.title}
                className="flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface text-left transition hover:-translate-y-1 hover:shadow-xl">
                {i.image && <PictureSlot src={i.image} alt="" label="Photo" className="aspect-[16/10]" />}
                <span className="flex flex-1 flex-col gap-2 p-5">
                  {i.category && <span className="text-[13px] font-bold text-link">{i.category}</span>}
                  <span className="font-head text-xl font-bold leading-snug">{i.title}</span>
                  {i.summary && <span className="whitespace-pre-line text-[15px] leading-relaxed text-muted">{htmlToText(i.summary)}</span>}
                  {n > 1 && <span className="mt-auto pt-2 text-sm font-semibold text-link">{n} photos · click to view</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {open && photos.length > 0 && (
        <Lightbox open onClose={() => setOpen(null)} title={open.title} photos={photos} index={index} onIndexChange={setIndex} />
      )}
    </Section>
  )
}
