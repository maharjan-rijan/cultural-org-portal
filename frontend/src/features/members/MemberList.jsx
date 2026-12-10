import { useMemo } from 'react'
import PersonCard from '@/components/common/PersonCard'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import Pagination from '@/components/data/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import { useListParams } from '@/hooks/useListParams'
import { provinceOptions } from '@/features/committee/committeeData'

const PAGE_SIZE = { grid: 12, table: 15 }

/** Search + province filter + pagination for members, shown as photo cards (grid) or a table. */
export default function MemberList({ members, variant }) {
  const { values, page, setParams } = useListParams(['q', 'province'])
  const size = PAGE_SIZE[variant]

  const filtered = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    return members.filter(
      (m) => (!values.province || m.province === values.province) && (!q || Object.values(m).join(' ').toLowerCase().includes(q)),
    )
  }, [members, values.q, values.province])

  const pageCount = Math.max(1, Math.ceil(filtered.length / size))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * size, current * size)

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-[1fr_240px]">
        <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search members" placeholder="Search by name, branch or number" />
        <SelectField label="Province" value={values.province} onChange={(province) => setParams({ province })} options={provinceOptions} className="[&>label]:sr-only" />
      </div>

      <p className="text-sm font-semibold text-muted" aria-live="polite">{filtered.length} member{filtered.length === 1 ? '' : 's'} found</p>

      {!visible.length && <EmptyState title="No members found" text="Try a different name or province." />}

      {visible.length > 0 && variant === 'grid' && (
        <ul className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((m) => <li key={m.id}><PersonCard person={m} /></li>)}
        </ul>
      )}

      {visible.length > 0 && variant === 'table' && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <caption className="sr-only">Member list</caption>
            <thead className="bg-soft text-sm">
              <tr>{['Name', 'Member no.', 'Branch', 'Province', 'Since'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {visible.map((m) => (
                <tr key={m.id} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">{m.name}</th>
                  <td className="px-4 py-3">{m.memberNo}</td>
                  <td className="px-4 py-3">{m.branch}</td>
                  <td className="px-4 py-3">{m.province}</td>
                  <td className="px-4 py-3">{m.since}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={current} pageCount={pageCount} onChange={(n) => setParams({ page: n })} />
    </div>
  )
}
