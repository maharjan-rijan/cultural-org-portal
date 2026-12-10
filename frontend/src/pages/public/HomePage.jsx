import SeoHead from '@/components/common/SeoHead'
import { useHomeContent } from '@/features/home/useHomeContent'
import Hero from '@/features/home/sections/Hero'
import QuickLinks from '@/features/home/sections/QuickLinks'
import LatestNews from '@/features/home/sections/LatestNews'
import UpcomingEvents from '@/features/home/sections/UpcomingEvents'
import ChairpersonAbout from '@/features/home/sections/ChairpersonAbout'
import CulturePillars from '@/features/home/sections/CulturePillars'
import Leadership from '@/features/home/sections/Leadership'
import GalleryPreview from '@/features/home/sections/GalleryPreview'
import JoinBand from '@/features/home/sections/JoinBand'
import { siteConfig } from '@/config/site'

export default function HomePage() {
  const c = useHomeContent()
  return (
    <>
      <SeoHead title={`${siteConfig.name} | Heritage, Language, Community`} description={siteConfig.description} />
      <Hero content={c.hero} />
      // <QuickLinks items={c.quickLinks} />
      <LatestNews posts={c.news} />
      // <UpcomingEvents events={c.events} documents={c.documents} />
      <ChairpersonAbout chairperson={c.chairperson} about={c.about} />
      <CulturePillars pillars={c.pillars} />
      <Leadership leaders={c.leaders} />
      <GalleryPreview items={c.gallery} />
      <JoinBand content={c.join} />
    </>
  )
}
