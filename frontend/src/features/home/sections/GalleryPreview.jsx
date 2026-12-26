import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import PictureSlot from '../../../components/common/PictureSlot'

export default function GalleryPreview({ items }) {
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="ग्यालरी · Gallery" title="Moments from our events" actionLabel="Photos, videos and books" actionTo="/gallery" />
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((g, i) => (
          <figure key={g.id} className={`group relative m-0 aspect-[4/3] overflow-hidden rounded-2xl ${i === 0 ? 'col-span-2 row-span-2 aspect-auto sm:col-span-2' : ''}`}>
            <PictureSlot src={g.src} alt={g.alt} label="Event photo" className="transition duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            {g.caption && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-3 pb-2 pt-8 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                {g.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </Section>
  )
}
