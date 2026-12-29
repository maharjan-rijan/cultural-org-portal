import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import JoinBand from '@/features/home//sections/JoinBand'
import WhoWeAre from '@/features/about/sections/WhoWeAre'
import VisionMission from '@/features/about/sections/VisionMission'
import Structure from '@/features/about/sections/Structure'
import History from '@/features/about/sections/History'
import Values from '@/features/about/sections/Values'
import AboutGallery from '@/features/about/sections/AboutGallery'
import { useAbout, useAboutImages } from '@/features/about/useAbout'
import { siteConfig } from '@/config/site'

export default function AboutPage() {
  const data = useAbout()
  const images = useAboutImages()
  return (
    <>
      <SeoHead title={`About us | ${siteConfig.name}`} description={data.header.subtitle} />
      <PageHeader {...data.header} />
      <WhoWeAre content={data.whoWeAre} image={images[0]} />
      <VisionMission items={data.direction} />
      <Structure content={data.structure} />
      <History items={data.history} />
      <Values items={data.values} />
      <AboutGallery images={images} />
      <JoinBand content={data.cta} />
    </>
  )
}
