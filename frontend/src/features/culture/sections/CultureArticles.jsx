import { useQuery } from '@tanstack/react-query'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import Card from '@/components/ui/Card'
import PictureSlot from '@/components/common/PictureSlot'
import { contentApi } from '@/api/content'

/** Culture pages written in the dashboard (Culture). Hidden until at least one is published. */
export default function CultureArticles() {
  const list = useQuery({ queryKey: ['content', 'culture', 'public'], queryFn: () => contentApi.list('culture', { per_page: 12 }) })
  const items = list.data?.data ?? []
  if (!items.length) return null
  return (
    <Section id="articles" innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="लेख · Articles" title="From our culture desk" />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <li key={i.id}>
            <Card className="flex h-full flex-col overflow-hidden rounded-[20px]">
              {i.image && <PictureSlot src={i.image} alt="" label="Photo" className="aspect-[16/10]" />}
              <div className="flex flex-1 flex-col gap-2 p-5">
                {i.category && <span className="text-[13px] font-bold text-link">{i.category}</span>}
                <h3 className="font-head text-xl font-bold leading-snug">{i.title}</h3>
                {i.summary && <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted">{i.summary}</p>}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  )
}
