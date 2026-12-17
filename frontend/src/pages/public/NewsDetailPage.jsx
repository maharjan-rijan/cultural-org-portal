import { Link, useParams } from 'react-router-dom'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import PostCard from '@/components/common/PostCard'
import PictureSlot from '@/components/common/PictureSlot'
import RichText from '@/components/common/RichText'
import ImageGrid from '@/components/common/ImageGrid'
import ShareButtons from '@/components/common/ShareButtons'
import EmptyState from '@/components/ui/EmptyState'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { useQuery } from '@tanstack/react-query'
import { contentApi } from '@/api/content'
import { toPost } from '@/features/content/toPost'

export default function NewsDetailPage() {
  const { slug } = useParams()
  const item = useQuery({ queryKey: ['content', 'news', slug], queryFn: () => contentApi.show('news', slug), retry: false })
  const post = item.data ? toPost(item.data) : null
  const more = useQuery({
    queryKey: ['content', 'news', 'related', post?.category],
    queryFn: () => contentApi.list('news', { category: post.category, per_page: 4 }),
    enabled: !!post,
  })

  if (item.isPending) return <Section><p role="status" className="text-muted">Loading...</p></Section>

  if (!post) {
    return (
      <Section>
        <EmptyState title="Article not found" text="It may have been moved or removed.">
          <Button to="/news" size="md" className="mt-3">Back to news</Button>
        </EmptyState>
      </Section>
    )
  }

  const related = (more.data?.data ?? []).map(toPost).filter((p) => p.slug !== post.slug).slice(0, 3)
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'News', to: '/news' }, { label: post.category }]

  return (
    <>
      <SeoHead title={post.title} description={post.excerpt} image={post.image} />
      <PageHeader title={post.title} subtitle={`${post.category} · ${post.date}`} crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-10">
        <article className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
          <div className="aspect-video overflow-hidden rounded-3xl">
            <PictureSlot src={post.image} alt={post.title} label="Article photo" />
          </div>
          <p className="text-xl font-semibold leading-relaxed">{post.excerpt}</p>
          <RichText html={post.bodyHtml} className="text-[17px] leading-[1.85] text-muted" />
          <ImageGrid images={post.images} title={post.title} />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <ShareButtons title={post.title} />
            <Link to="/news" className="inline-flex min-h-11 items-center gap-2 font-bold text-link">
              <Icon name="chevronLeft" size={18} strokeWidth={2} /> All news
            </Link>
          </div>
        </article>

        {related.length > 0 && (
          <div className="flex flex-col gap-5">
            <h2 className="font-head text-2xl font-bold">Related articles</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((p) => <PostCard key={p.slug} post={p} variant="grid" />)}
            </div>
          </div>
        )}
      </Section>
    </>
  )
}
