import { useMemo, useState } from 'react'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import { members } from '@/features/dashboard/dashboardData'
import { provinceOptions } from '@/features/committee/committeeData'

export default function MembersAdminPage() {
  const [q, setQ] = useState('')
  const [province, setProvince] = useState('')

  const rows = useMemo(
    () => members.filter((m) => (!province || m.province === province) && `${m.name} ${m.memberNo} ${m.branch}`.toLowerCase().includes(q.trim().toLowerCase())),
    [q, province],
  )

  return (
    <>
      <DashHeader title="Members" subtitle={`${rows.length} member${rows.length === 1 ? '' : 's'} found`} />
      <div className="mb-5 grid gap-4 md:grid-cols-[1fr_240px]">
        <SearchField value={q} onChange={setQ} label="Search members" placeholder="Search by name, number or branch" />
        <SelectField label="Province" value={province} onChange={setProvince} options={provinceOptions} className="[&>label]:sr-only" />
      </div>
      <DataTable caption="Members" rows={rows} columns={[
        { key: 'memberNo', header: 'Member no.' },
        { key: 'name', header: 'Name' },
        { key: 'branch', header: 'Branch' },
        { key: 'province', header: 'Province' },
        { key: 'phone', header: 'Phone' },
        { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]} />
    </>
  )
}
