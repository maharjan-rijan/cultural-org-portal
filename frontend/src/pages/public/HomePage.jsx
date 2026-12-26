import SeoHead from '@/components/common/SeoHead'
import { useHomeContent } from '@/features/home/useHomeContent'
import { useHomeImages } from '@/features/home/useHomeImages'
import { demoNews } from '@/features/home/demoPictures'
import Hero from '@/features/home/sections/Hero'
import LatestNews from '@/features/home/sections/LatestNews'
import ChairpersonAbout from '@/features/home/sections/ChairpersonAbout'
import CulturePillars from '@/features/home/sections/CulturePillars'
import Leadership from '@/features/home/sections/Leadership'
import GalleryPreview from '@/features/home/sections/GalleryPreview'
import CalendarSection from '@/features/home/sections/CalendarSection'
import JoinBand from '@/features/home/sections/JoinBand'
import { siteConfig } from '@/config/site'

export default function HomePage() {
  const c = useHomeContent()
  const img = useHomeImages()
  // Real published news when there is some; otherwise the sample posts, each with a demo picture.
  const news = img.realNews.length ? img.realNews : c.news.map((n, i) => ({ ...n, image: n.image ?? demoNews[i % demoNews.length] }))
  const chairperson = { ...c.chairperson, ...(img.chairperson ?? {}) }

  return (
    <>
      <SeoHead title={`${siteConfig.name} | Heritage, Language, Community`} description={siteConfig.description} />
      <Hero content={c.hero} slides={img.heroSlides} />
      {/* QuickLinks and UpcomingEvents are switched off for now (components are still in features/home/sections) */}
      <LatestNews posts={news} />
      <CalendarSection />
      <ChairpersonAbout chairperson={chairperson} about={c.about} aboutImage={img.aboutImage} />
      <CulturePillars pillars={c.pillars} />
      <Leadership />
      <GalleryPreview items={img.gallery} />
      <JoinBand content={c.join} />
    </>
  )
}
