import { useMemo } from 'react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import PostCard from '@/components/common/PostCard'
import SearchField from '@/components/form/SearchField'
import Pagination from '@/components/data/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import { useListParams } from '@/hooks/useListParams'
import { cx } from '@/utils/cx'
import { categoryOptions, posts } from '@/features/news/newsData'

const PAGE_SIZE = 6
const crumbs = [{ label: 'Home', to: '/' }, { label: 'News' }]

export default function NewsPage() {
  const { values, page, setParams } = useListParams(['q', 'category'])

  const filtered = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    return posts.filter(
      (p) => (!values.category || p.category === values.category) && (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q)),
    )
  }, [values.q, values.category])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <>
      <SeoHead title="News and notices" description="Latest news, notices and press releases from our community." />
      <PageHeader title="News and notices" native="समाचार तथा सूचना" subtitle="Announcements, event reports and press releases." crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search news" placeholder="Search news and notices" className="max-w-[520px]" />
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            {categoryOptions.map((c) => {
              const active = values.category === c.value
              return (
                <button key={c.value || 'all'} type="button" aria-pressed={active} onClick={() => setParams({ category: c.value })}
                  className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold',
                    active ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')}>
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>

        {visible.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => <PostCard key={p.slug} post={p} variant="grid" />)}
          </div>
        ) : (
          <EmptyState title="No articles found" text="Try a different search or category." />
        )}

        <Pagination page={current} pageCount={pageCount} onChange={(n) => setParams({ page: n })} />
      </Section>
    </>
  )
}
