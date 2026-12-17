import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { messagesApi } from '@/api/messages'
import { errorText } from '@/api/admin'
import { useAuth } from '@/store/AuthContext'
import { can } from '@/config/permissions'
import { subjectOptions } from '@/features/contact/schemas'
import DashHeader from '@/components/dashboard/DashHeader'
import FilterChips from '@/components/dashboard/FilterChips'
import Pagination from '@/components/dashboard/Pagination'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import Button from '@/components/ui/Button'
import { cx } from '@/utils/cx'

const subjectLabel = (v) => subjectOptions.find((o) => o.value === v)?.label ?? v

/** Messages sent through the public Contact page. Unread ones are marked; open one to read it. */
export default function MessagesPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const [removing, setRemoving] = useState(null)
  const params = { page, status: status === 'all' ? undefined : status }
  const list = useQuery({ queryKey: ['messages', params], queryFn: () => messagesApi.list(params), placeholderData: keepPreviousData })
  const refresh = () => qc.invalidateQueries({ queryKey: ['messages'] })

  const mark = useMutation({ mutationFn: ({ id, read }) => messagesApi.mark(id, read), onSuccess: refresh })
  const remove = useMutation({ mutationFn: () => messagesApi.remove(removing.id), onSuccess: () => { setRemoving(null); refresh() } })
  const mayMark = can(user, 'messages.update'), mayDelete = can(user, 'messages.delete')

  const toggle = (m) => {
    setOpen(open === m.id ? null : m.id)
    if (open !== m.id && !m.read && mayMark) mark.mutate({ id: m.id, read: true })
  }

  return (
    <>
      <DashHeader title="Messages" subtitle={`${list.data?.meta?.unread ?? '...'} unread. Sent from the Contact page.`} />
      <div className="mb-5">
        <FilterChips label="Filter messages" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={['all', 'unread', 'read']} />
      </div>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : list.data.data.length === 0 ? <p className="text-muted">No messages.</p>
        : (
          <ul className="flex flex-col gap-3">
            {list.data.data.map((m) => (
              <li key={m.id} className="rounded-2xl border border-line bg-surface">
                <button type="button" aria-expanded={open === m.id} onClick={() => toggle(m)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-left">
                  <span className={cx('h-2.5 w-2.5 shrink-0 rounded-full', m.read ? 'bg-line' : 'bg-primary')} aria-hidden="true" />
                  <span className={cx('min-w-0 flex-1', !m.read && 'font-bold')}>
                    <span className="block truncate">{m.name} · {subjectLabel(m.subject)}</span>
                    <span className="block truncate text-sm font-normal text-muted">{m.message}</span>
                  </span>
                  <span className="text-sm text-muted">{m.received_label}</span>
                  {!m.read && <span className="sr-only">Unread</span>}
                </button>
                {open === m.id && (
                  <div className="flex flex-col gap-3 border-t border-line p-4">
                    <p className="whitespace-pre-line leading-relaxed">{m.message}</p>
                    <p className="text-sm text-muted">
                      <a className="font-semibold text-link underline" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${subjectLabel(m.subject)}`)}`}>{m.email}</a>
                      {m.phone ? ` · ${m.phone}` : ''}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="md" to={`mailto:${m.email}`} variant="outline">Reply by email</Button>
                      {mayMark && <Button size="md" variant="outline" onClick={() => mark.mutate({ id: m.id, read: !m.read })}>{m.read ? 'Mark as unread' : 'Mark as read'}</Button>}
                      {mayDelete && <Button size="md" variant="outline" onClick={() => { remove.reset(); setRemoving(m) }}>Delete</Button>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      <div className="mt-5"><Pagination meta={list.data?.meta} onPage={setPage} /></div>

      <ConfirmDialog open={!!removing} title="Delete this message?" confirmLabel="Delete"
        text={removing ? `The message from ${removing.name} will be removed.${remove.isError ? ` ${errorText(remove.error)}` : ''}` : ''}
        onConfirm={() => remove.mutate()} onClose={() => setRemoving(null)} />
    </>
  )
}
