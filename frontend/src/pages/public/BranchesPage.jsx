import { useMemo } from 'react'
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
import { branches, provinceOptions } from '@/features/branches/branchesData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Branches' }]

export default function BranchesPage() {
  const { values, setParams } = useListParams(['q', 'province'])

  const results = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    return branches.filter(
      (b) =>
        (!values.province || b.province === values.province) &&
        (!q || [b.name, b.district, b.contact].some((s) => s.toLowerCase().includes(q))),
    )
  }, [values.q, values.province])

  return (
    <>
      <SeoHead title="Branches" description="Find a branch near you across Nepal and abroad." />
      <PageHeader title="Our branches" native="हाम्रा शाखाहरू" subtitle="Find the branch nearest to you, from the provinces to overseas chapters." crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-8">
        <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
          <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search branches" placeholder="Search by branch, district or contact person" />
          <SelectField value={values.province} onChange={(province) => setParams({ province })} options={provinceOptions} className="[&>label]:sr-only" label="Province" />
        </div>

        <p className="text-sm font-semibold text-muted" aria-live="polite">{results.length} branch{results.length === 1 ? '' : 'es'} found</p>

        {results.length ? (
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
