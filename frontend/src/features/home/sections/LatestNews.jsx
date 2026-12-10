import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import PostCard from '../../../components/common/PostCard'

export default function LatestNews({ posts }) {
  const [featured, ...rest] = posts
  return (
    <Section tone="surface" innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="समाचार · Latest news" title="From our community" actionLabel="View all news" actionTo="/news" />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {featured && <PostCard post={featured} variant="featured" />}
        <div className="flex flex-col gap-4">
          {rest.map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      </div>
    </Section>
  )
}
