import { useMemo } from 'react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import SearchField from '@/components/form/SearchField'
import Pagination from '@/components/data/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import DownloadRow from '@/features/downloads/DownloadRow'
import { useListParams } from '@/hooks/useListParams'
import { cx } from '@/utils/cx'
import { categories, documents } from '@/features/downloads/downloadsData'

const PAGE_SIZE = 8
const crumbs = [{ label: 'Home', to: '/' }, { label: 'Downloads' }]

export default function DownloadsPage() {
  const { values, page, setParams } = useListParams(['q', 'category'])

  const filtered = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    return documents.filter((d) => (!values.category || d.category === values.category) && (!q || d.title.toLowerCase().includes(q)))
  }, [values.q, values.category])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <>
      <SeoHead title="Downloads" description="Forms, reports, notices and publications." />
      <PageHeader title="Downloads" native="डाउनलोड" subtitle="Forms, constitution, reports, notices and publications." crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search downloads" placeholder="Search documents" className="max-w-[520px]" />
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = values.category === c.value
              return (
                <button key={c.value || 'all'} type="button" aria-pressed={active} onClick={() => setParams({ category: c.value })}
                  className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold', active ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')}>
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>

        {visible.length ? (
          <ul className="flex flex-col gap-3">{visible.map((d) => <DownloadRow key={d.id} doc={d} />)}</ul>
        ) : (
          <EmptyState title="No documents found" text="Try a different search or category." />
        )}

        <Pagination page={current} pageCount={pageCount} onChange={(n) => setParams({ page: n })} />
      </Section>
    </>
  )
}
