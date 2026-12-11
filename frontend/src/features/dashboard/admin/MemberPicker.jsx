import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/api/admin'
import { useDebounced } from '@/features/dashboard/useDebounced'
import { cx } from '@/utils/cx'

/** Search active members (your branch only if you are a branch admin) and pick one. onChange(member | null). */
export default function MemberPicker({ value, onChange }) {
  const [q, setQ] = useState('')
  const search = useDebounced(q)
  const options = useQuery({ queryKey: ['member-options', search], queryFn: () => adminApi.memberOptions(search) })

  if (value) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-soft px-4 py-3">
        <p><strong>{value.name}</strong> <span className="text-muted">{value.member_no}</span></p>
        <button type="button" onClick={() => onChange(null)} className="min-h-9 font-bold text-link">Change</button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="member-picker" className="text-sm font-semibold">Member</label>
      <input id="member-picker" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or member number"
        className="min-h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink" />
      <ul className="max-h-48 overflow-y-auto rounded-xl border border-line">
        {options.isPending && <li className="px-4 py-3 text-muted">Searching...</li>}
        {options.data?.length === 0 && <li className="px-4 py-3 text-muted">No active members found.</li>}
        {options.data?.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => onChange(m)} className={cx('flex min-h-11 w-full items-center justify-between gap-3 px-4 text-left hover:bg-soft')}>
              <span className="font-semibold">{m.name}</span><span className="text-sm text-muted">{m.member_no}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
