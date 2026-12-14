import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminContentApi, contentForm } from '@/api/content'
import { errorText } from '@/api/admin'
import { contentTypes } from '@/features/dashboard/content/contentConfig'
import ContentFormDialog from '@/features/dashboard/content/ContentFormDialog'
import { useAuth } from '@/store/AuthContext'
import { can, seesAllBranches } from '@/config/permissions'
import { CONTENT_MODULE } from '@/features/dashboard/content/contentConfig'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import ActionMenu from '@/components/dashboard/ActionMenu'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import FilterChips from '@/components/dashboard/FilterChips'
import Pagination from '@/components/dashboard/Pagination'
import Button from '@/components/ui/Button'

const HEADERS = { title: 'Title', category: 'Category', date: 'Date', status: 'Status', branch: 'Written by' }

/**
 * One screen for Culture, News and Gallery (type = 'culture' | 'news' | 'gallery'), saved through the API.
 * The central secretary and super admin see everything; a branch secretary sees and changes only their own branch's items.
 */
export default function ContentManagerPage({ type }) {
  const cfg = contentTypes[type]
  const { user } = useAuth()
  const qc = useQueryClient()
  const central = seesAllBranches(user)
  // What this role may do comes from the RBAC matrix (culture = pages module).
  const mod = CONTENT_MODULE[type]
  const mayCreate = can(user, `${mod}.create`), mayUpdate = can(user, `${mod}.update`), mayDelete = can(user, `${mod}.delete`), mayPublish = can(user, `${mod}.publish`)
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [removing, setRemoving] = useState(null)

  const params = { page, status: status === 'all' ? undefined : status }
  const list = useQuery({ queryKey: ['admin-content', type, params], queryFn: () => adminContentApi.list(type, params), placeholderData: keepPreviousData })
  const done = () => { qc.invalidateQueries({ queryKey: ['admin-content', type] }); qc.invalidateQueries({ queryKey: ['content', type] }) }

  const save = useMutation({
    mutationFn: (values) => (editing === 'new' ? adminContentApi.create(type, contentForm(values)) : adminContentApi.update(type, editing.id, contentForm(values))),
    onSuccess: () => { setEditing(null); done() },
  })
  const changeStatus = useMutation({
    mutationFn: ({ row, status: next }) => adminContentApi.setStatus(type, row.id, next),
    onSuccess: done,
  })
  const remove = useMutation({
    mutationFn: () => adminContentApi.remove(type, removing.id),
    onSuccess: () => { setRemoving(null); done() },
  })

  const keys = central ? [...cfg.columns, 'branch'] : cfg.columns
  const columns = [
    ...keys.map((key) => ({
      key, header: HEADERS[key] ?? key,
      render: key === 'status' ? (r) => <StatusBadge status={r.status} /> : key === 'branch' ? (r) => r.branch ?? 'Central' : undefined,
    })),
    {
      key: 'actions', header: 'Actions',
      render: (r) => (
        <ActionMenu name={r.title} items={[
          { label: 'Publish', show: mayPublish && r.status !== 'published', onClick: () => changeStatus.mutate({ row: r, status: 'published' }) },
          { label: 'Unpublish', show: mayPublish && r.status === 'published', onClick: () => changeStatus.mutate({ row: r, status: 'draft' }) },
          { label: 'Edit', show: mayUpdate, onClick: () => { save.reset(); setEditing(r) } },
          { label: 'Delete', show: mayDelete, onClick: () => { remove.reset(); setRemoving(r) } },
        ]} />
      ),
    },
  ]

  return (
    <>
      <DashHeader title={cfg.title} subtitle={cfg.subtitle}>
        {mayCreate && <Button size="md" onClick={() => { save.reset(); setEditing('new') }}>Add {cfg.noun}</Button>}
      </DashHeader>

      {!mayPublish && <p role="note" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-muted">You can save drafts and send items for review. A publisher approves what goes on the site.</p>}
      {!central && <p role="note" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-muted">You see and change only what your branch has written.</p>}

      <div className="mb-5">
        <FilterChips label="Filter by status" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={['all', 'draft', 'review', 'published']} />
      </div>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : <>
            <DataTable caption={cfg.title} rows={list.data.data} columns={columns} empty={`No ${cfg.noun}s yet. Use Add ${cfg.noun}.`} />
            <Pagination meta={list.data.meta} onPage={setPage} />
          </>}

      <ContentFormDialog key={editing === 'new' ? 'new' : editing?.id ?? 'none'} open={!!editing}
        title={editing === 'new' ? `Add ${cfg.noun}` : `Edit ${cfg.noun}`}
        fields={cfg.fields
          .filter((f) => !(f.name === 'status' && !mayPublish && editing?.status === 'published')) // an editor cannot change a live item's status
          .map((f) => (f.name === 'status' && !mayPublish ? { ...f, options: f.options.filter((o) => o.value !== 'published') } : f))}
        item={editing === 'new' ? null : editing} busy={save.isPending} error={save.isError ? errorText(save.error) : ''}
        onSave={(values) => save.mutate(values)} onClose={() => setEditing(null)} />

      <ConfirmDialog open={!!removing} title={`Delete ${cfg.noun}?`} confirmLabel="Delete"
        text={removing ? `"${removing.title}" will be removed from the site.${remove.isError ? ` ${errorText(remove.error)}` : ''}` : ''}
        onConfirm={() => remove.mutate()} onClose={() => setRemoving(null)} />
    </>
  )
}
