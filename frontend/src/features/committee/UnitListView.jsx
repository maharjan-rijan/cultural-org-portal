import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { committeeApi } from '@/api/committee'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import Pagination from '@/components/data/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import { useListParams } from '@/hooks/useListParams'
import UnitCard from '@/features/committee/components/UnitCard'
import { provinceOptions, typeOptions } from '@/features/committee/committeeData'

const PAGE_SIZE = 9

/**
 * Searchable, filterable, paginated list of committees.
 * showProvince / showType decide which filters are shown for this level.
 */
export default function UnitListView({ level, searchLabel, showProvince = true, showType = false }) {
  const { values, page, setParams } = useListParams(['q', 'province', 'type'])
  const { data: units = [], isPending, isError, refetch } = useQuery({ queryKey: ['committee', level], queryFn: () => committeeApi.units(level) })

  const filtered = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    return units.filter(
      (u) =>
        (!values.province || u.province === values.province) &&
        (!values.type || u.type === values.type) &&
        (!q || `${u.name} ${u.area}`.toLowerCase().includes(q)),
    )
  }, [units, values.q, values.province, values.type])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-[1fr_220px_220px]">
        <SearchField value={values.q} onChange={(q) => setParams({ q })} label={searchLabel} placeholder={searchLabel} />
        {showProvince && <SelectField label="Province" value={values.province} onChange={(province) => setParams({ province })} options={provinceOptions} className="[&>label]:sr-only" />}
        {showType && <SelectField label="Type" value={values.type} onChange={(type) => setParams({ type })} options={typeOptions} className="[&>label]:sr-only" />}
      </div>

      <p className="text-sm font-semibold text-muted" aria-live="polite">{isPending ? 'Loading committees...' : `${filtered.length} committee${filtered.length === 1 ? '' : 's'} found`}</p>

      {isError ? (
        <EmptyState title="Could not load the committees" text="Please check your connection and try again.">
          <button type="button" onClick={() => refetch()} className="mt-2 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold hover:text-link">Try again</button>
        </EmptyState>
      ) : isPending ? null : visible.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((u) => <li key={u.id}><UnitCard unit={u} /></li>)}
        </ul>
      ) : (
        <EmptyState title="No committee found" text="Try a different name or filter." />
      )}

      <Pagination page={current} pageCount={pageCount} onChange={(n) => setParams({ page: n })} />
    </div>
  )
}
