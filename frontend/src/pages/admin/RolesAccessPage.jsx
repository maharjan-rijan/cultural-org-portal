import { useMemo, useState } from 'react'
import { MATRIX_ASSIGN, MATRIX_MODULES, MATRIX_RESPONSIBILITIES, ROLE_LETTERS } from '@/config/rbac'
import { ROLE_LABELS, STAFF_ROLES } from '@/config/permissions'
import DashHeader from '@/components/dashboard/DashHeader'
import { cx } from '@/utils/cx'

const ROLES = [...STAFF_ROLES, 'member']
const PROFILE_LABELS = {
  'super-admin': 'Super admin', admin: 'Admin', 'content-editor': 'Content editor', 'content-publisher': 'Content publisher',
  'event-manager': 'Event manager', 'membership-officer': 'Membership officer', 'finance-officer': 'Finance officer', 'branch-admin': 'Branch admin',
}
const LEGEND = 'C create · R read · U update · D delete · P publish or approve'
const BRANCH = new Set(['branch-chairperson', 'branch-secretary', 'branch-treasurer', 'membership-officer'])

/** Read-only view of the RBAC matrix: what each role is responsible for and what it may do in every module. */
export default function RolesAccessPage() {
  const [role, setRole] = useState('')
  const modules = Object.entries(MATRIX_MODULES)
  const shown = useMemo(() => (role ? ROLES.filter((r) => r === role) : ROLES), [role])

  return (
    <>
      <DashHeader title="Roles and access" subtitle="Who is responsible for what. This follows the access matrix and is the same list the server uses." />

      <section aria-labelledby="resp" className="mb-8 flex flex-col gap-3">
        <h2 id="resp" className="font-head text-xl font-bold">Responsibilities</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {ROLES.map((r) => (
            <li key={r} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface p-4">
              <p className="flex flex-wrap items-center gap-2 font-bold">
                {ROLE_LABELS[r]}
                {BRANCH.has(r) && <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-muted">Own branch only</span>}
              </p>
              <p className="text-[15px] text-muted">{MATRIX_RESPONSIBILITIES[r]}</p>
              {(MATRIX_ASSIGN[r] ?? []).length > 0 && (
                <p className="text-xs text-muted">Works as: {MATRIX_ASSIGN[r].map((p) => PROFILE_LABELS[p] ?? p).join(', ')}</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="matrix" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="matrix" className="font-head text-xl font-bold">Access matrix</h2>
            <p className="text-sm text-muted">{LEGEND}. A dash means no access. Every signed-in person also holds the Member row.</p>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)} className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal">
              <option value="">All roles</option>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
            </select>
          </label>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[900px] text-center text-sm">
            <caption className="sr-only">Access matrix</caption>
            <thead className="bg-soft">
              <tr>
                <th scope="col" className="sticky left-0 bg-soft px-4 py-3 text-left font-bold">Role</th>
                {modules.map(([k, label]) => <th key={k} scope="col" className="px-3 py-3 font-bold">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r} className="border-t border-line">
                  <th scope="row" className="sticky left-0 bg-surface px-4 py-3 text-left font-semibold whitespace-nowrap">{ROLE_LABELS[r]}</th>
                  {modules.map(([k]) => {
                    const letters = r === 'super-admin' ? 'CRUDP' : ROLE_LETTERS[r]?.[k] ?? ''
                    return <td key={k} className={cx('px-3 py-3 font-mono tracking-wide', !letters && 'text-muted')}>{letters || '-'}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
