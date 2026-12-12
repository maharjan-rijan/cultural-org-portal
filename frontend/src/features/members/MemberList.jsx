import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import PersonCard from '@/components/common/PersonCard'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import EmptyState from '@/components/ui/EmptyState'
import { useListParams } from '@/hooks/useListParams'
import { membersApi } from '@/api/members'

/** People appointed to one position, read from the database and grouped under their own branch. */
export default function MemberList({ position }) {
  const { values, setParams } = useListParams(['q', 'branch'])
  const { data: people = [], isPending, isError, refetch } = useQuery({ queryKey: ['position-members', position], queryFn: () => membersApi.byPosition(position) })

  const branchOptions = useMemo(
    () => [{ value: '', label: 'All branches' }, ...[...new Map(people.filter((p) => p.branch).map((p) => [p.branch.id, p.branch.name])).entries()].map(([id, name]) => ({ value: String(id), label: name }))],
    [people],
  )

  const groups = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    const shown = people.filter((p) => (!values.branch || String(p.branch?.id) === values.branch) && (!q || p.name.toLowerCase().includes(q)))
    const map = new Map()
    shown.forEach((p) => {
      const name = p.branch?.name ?? 'Central'
      map.set(name, [...(map.get(name) ?? []), p])
    })
    return { total: shown.length, list: [...map.entries()] }
  }, [people, values.q, values.branch])

  if (isPending) return <p role="status" className="text-muted">Loading...</p>
  if (isError) {
    return (
      <EmptyState title="Could not load this list" text="Please check your connection and try again.">
        <button type="button" onClick={() => refetch()} className="mt-2 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold hover:text-link">Try again</button>
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-[1fr_260px]">
        <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search by name" placeholder="Search by name" />
        <SelectField label="Branch" value={values.branch} onChange={(branch) => setParams({ branch })} options={branchOptions} className="[&>label]:sr-only" />
      </div>

      <p className="text-sm font-semibold text-muted" aria-live="polite">{groups.total} {groups.total === 1 ? 'person' : 'people'} found</p>

      {!groups.total && <EmptyState title="Nobody listed yet" text="Appointed members appear here under their branch." />}

      {groups.list.map(([branch, members]) => (
        <section key={branch} aria-label={branch} className="flex flex-col gap-5">
          <h2 className="border-b border-line pb-2 font-head text-xl font-bold">{branch}</h2>
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {members.map((m) => <li key={m.id}><PersonCard person={m} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
