import { useQuery } from '@tanstack/react-query'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import ImageGrid from '@/components/common/ImageGrid'
import { aboutImagesApi } from '@/api/content'

/** Pictures added by the super admin (uploaded, or picked from the gallery). Hidden when there are none. */
export default function AboutGallery() {
  const q = useQuery({ queryKey: ['about-images'], queryFn: aboutImagesApi.publicList, staleTime: 60 * 1000 })
  const images = q.data ?? []
  if (!images.length) return null
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="तस्बिर · Photos" title="Our community in pictures" />
      <ImageGrid images={images} title="About us" className="lg:!grid-cols-4" />
    </Section>
  )
}
