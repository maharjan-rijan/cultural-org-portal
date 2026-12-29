import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import RichInline from '@/components/common/RichInline'
import JoinBand from '@/features/home//sections/JoinBand'
import WhoWeAre from '@/features/about/sections/WhoWeAre'
import VisionMission from '@/features/about/sections/VisionMission'
import Structure from '@/features/about/sections/Structure'
import History from '@/features/about/sections/History'
import Values from '@/features/about/sections/Values'
import { useAbout, useAboutImages } from '@/features/about/useAbout'
import { htmlToText } from '@/utils/sanitizeHtml'
import { siteConfig } from '@/config/site'

export default function AboutPage() {
  const data = useAbout()
  const [photo] = useAboutImages() // the one Community photo chosen by the super admin
  const h = data.header
  return (
    <>
      <SeoHead title={`About us | ${siteConfig.name}`} description={htmlToText(h.subtitle)} />
      <PageHeader
        crumbs={h.crumbs}
        title={<RichInline html={h.title} />}
        native={h.native ? <RichInline html={h.native} /> : undefined}
        subtitle={h.subtitle ? <RichInline html={h.subtitle} /> : undefined}
      />
      <WhoWeAre content={data.whoWeAre} image={photo} />
      <VisionMission items={data.direction} />
      <Structure content={data.structure} />
      <History items={data.history} />
      <Values items={data.values} />
      <JoinBand content={data.cta} />
    </>
  )
}
