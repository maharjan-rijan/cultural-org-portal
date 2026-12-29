import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import ImageGrid from '@/components/common/ImageGrid'

/** All pictures added by the super admin (the first also fills the photo frame at the top). Hidden unless there are two or more. */
export default function AboutGallery({ images = [] }) {
  if (images.length < 2) return null
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="तस्बिर · Photos" title="Our community in pictures" />
      <ImageGrid images={images} title="About us" className="lg:!grid-cols-4" />
    </Section>
  )
}
