import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import PictureSlot from '../../../components/common/PictureSlot'

export default function GalleryPreview({ items }) {
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="ग्यालरी · Gallery" title="Moments from our events" actionLabel="Photos, videos and books" actionTo="/gallery" />
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((g) => (
          <div key={g.id} className="aspect-[4/3] overflow-hidden rounded-2xl">
            <PictureSlot src={g.src} alt={g.alt} label="Event photo" />
          </div>
        ))}
      </div>
    </Section>
  )
}
