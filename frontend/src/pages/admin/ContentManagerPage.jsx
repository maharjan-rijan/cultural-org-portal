import { useState } from 'react'
import { contentTypes } from '@/features/dashboard/content/contentConfig'
import ContentFormDialog from '@/features/dashboard/content/ContentFormDialog'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import ActionMenu from '@/components/dashboard/ActionMenu'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import Button from '@/components/ui/Button'

const HEADERS = { title: 'Title', category: 'Category', date: 'Date', status: 'Status' }

/**
 * One screen for Culture, News and Gallery (type = 'culture' | 'news' | 'gallery').
 * Frontend only for now: Add, Edit and Delete change the list on this screen, nothing is saved to a server yet.
 */
export default function ContentManagerPage({ type }) {
  const cfg = contentTypes[type]
  // Mounted with key={type} (see routes), so each type starts from its own sample list.
  const [items, setItems] = useState(cfg.sample)
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [removing, setRemoving] = useState(null)

  const save = (values) => {
    setItems((list) => (editing === 'new'
      ? [{ ...values, id: Math.max(0, ...list.map((i) => i.id)) + 1 }, ...list]
      : list.map((i) => (i.id === editing.id ? { ...i, ...values } : i))))
    setEditing(null)
  }
  const remove = () => { setItems((list) => list.filter((i) => i.id !== removing.id)); setRemoving(null) }

  const columns = [
    ...cfg.columns.map((key) => ({
      key, header: HEADERS[key] ?? key,
      render: key === 'status' ? (r) => <StatusBadge status={r.status} /> : undefined,
    })),
    {
      key: 'actions', header: 'Actions',
      render: (r) => (
        <ActionMenu name={r.title} items={[
          { label: 'Edit', onClick: () => setEditing(r) },
          { label: 'Delete', onClick: () => setRemoving(r) },
        ]} />
      ),
    },
  ]

  return (
    <>
      <DashHeader title={cfg.title} subtitle={cfg.subtitle}>
        <Button size="md" onClick={() => setEditing('new')}>Add {cfg.noun}</Button>
      </DashHeader>

      <p role="note" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-muted">
        Preview: this screen is not connected to the server yet, so changes are lost when you leave the page.
      </p>

      <DataTable caption={cfg.title} rows={items} columns={columns} empty={`No ${cfg.noun}s yet. Use Add ${cfg.noun}.`} />

      <ContentFormDialog key={editing === 'new' ? 'new' : editing?.id ?? 'none'} open={!!editing}
        title={editing === 'new' ? `Add ${cfg.noun}` : `Edit ${cfg.noun}`} fields={cfg.fields}
        item={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />

      <ConfirmDialog open={!!removing} title={`Delete ${cfg.noun}?`} confirmLabel="Delete"
        text={removing ? `"${removing.title}" will be removed from this list.` : ''}
        onConfirm={remove} onClose={() => setRemoving(null)} />
    </>
  )
}
