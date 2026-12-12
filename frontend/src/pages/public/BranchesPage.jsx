import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import ChapterCard from '@/components/common/ChapterCard'
import PictureSlot from '@/components/common/PictureSlot'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import EmptyState from '@/components/ui/EmptyState'
import Button from '@/components/ui/Button'
import { useListParams } from '@/hooks/useListParams'
import { chaptersApi } from '@/api/chapters'
import { provinceOptions } from '@/features/branches/branchesData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Branches' }]

export default function BranchesPage() {
  const { values, setParams } = useListParams(['q', 'province'])

  const { data: branches = [], isPending, isError, refetch } = useQuery({ queryKey: ['branch-directory'], queryFn: chaptersApi.directory })

  const results = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    return branches.filter(
      (b) =>
        (!values.province || b.province === values.province) &&
        (!q || [b.name, b.district, b.contact, ...b.committee.map((c) => c.name)].some((s) => (s ?? '').toLowerCase().includes(q))),
    )
  }, [branches, values.q, values.province])

  return (
    <>
      <SeoHead title="Branches" description="Find a branch near you across Nepal and abroad." />
      <PageHeader title="Our branches" native="हाम्रा शाखाहरू" subtitle="Find the branch nearest to you, from the provinces to overseas chapters." crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-8">
        <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
          <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search branches" placeholder="Search by branch, district or chairperson or secretary" />
          <SelectField value={values.province} onChange={(province) => setParams({ province })} options={provinceOptions} className="[&>label]:sr-only" label="Province" />
        </div>

        <p className="text-sm font-semibold text-muted" aria-live="polite">{isPending ? 'Loading branches...' : `${results.length} branch${results.length === 1 ? '' : 'es'} found`}</p>

        {isError ? (
          <EmptyState title="Could not load the branches" text="Please check your connection and try again.">
            <button type="button" onClick={() => refetch()} className="mt-2 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold hover:text-link">Try again</button>
          </EmptyState>
        ) : isPending ? null : results.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((b) => <ChapterCard key={b.id} branch={b} />)}
          </div>
        ) : (
          <EmptyState title="No branch found" text="Try another name or province, or contact us to start a branch in your area." />
        )}
      </Section>

      <Section tone="surface" innerClassName="grid items-center gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <SectionHeading eyebrow="नक्सा · Map" title="Branches across Nepal" />
          <p className="text-[17px] leading-relaxed text-muted">
            Not seeing a branch near you? Local members can start a new branch with the support of the
            central committee.
          </p>
          <Button to="/contact" size="md" className="self-start">Start a branch</Button>
        </div>
        {/* Replace with a Google Maps / OpenStreetMap embed */}
        <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-line">
          <PictureSlot label="Branch map" />
        </div>
      </Section>
    </>
  )
}
