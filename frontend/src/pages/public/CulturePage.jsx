import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import Button from '@/components/ui/Button'
import CultureTopics from '@/features/culture/sections/CultureTopics'
import FestivalCalendar from '@/features/culture/sections/FestivalCalendar'
import LanguageCorner from '@/features/culture/sections/LanguageCorner'
import HeritageSites from '@/features/culture/sections/HeritageSites'
import CultureArticles from '@/features/culture/sections/CultureArticles'
import { topics } from '@/features/culture/cultureData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Culture' }]
const chips = [...topics.map((t) => ({ id: t.id, label: t.title })), { id: 'calendar', label: 'Festival calendar' }, { id: 'phrases', label: 'Language corner' }, { id: 'heritage', label: 'Heritage' }]

export default function CulturePage() {
  return (
    <>
      <SeoHead title="Our culture" description="Language, festivals, art and heritage of our community." />
      <PageHeader title="Our culture" native="हाम्रो संस्कृति" subtitle="Language, festivals, art and heritage, kept alive by every generation." crumbs={crumbs} />

      <Section className="!pb-0" innerClassName="!pb-0">
        <nav aria-label="On this page" className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:text-link">{c.label}</a>
          ))}
        </nav>
      </Section>

      <CultureTopics />
      <FestivalCalendar />
      <LanguageCorner />
      <HeritageSites />
      <CultureArticles />

      <Section tone="band" innerClassName="flex flex-col items-center gap-5 text-center">
        <h2 className="font-head text-[clamp(26px,3.4vw,38px)] font-bold">See our culture in pictures</h2>
        <Button to="/gallery" variant="band" size="lg">Open the gallery</Button>
      </Section>
    </>
  )
}
