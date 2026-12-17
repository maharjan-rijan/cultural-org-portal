import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '@/api/notifications'
import DashIcon from '@/components/dashboard/DashIcon'
import { cx } from '@/utils/cx'

/** "5 min ago", "2 h ago", "3 days ago", then the date. */
function ago(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} days ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** Bell in the dashboard header: unread count, latest notifications, click one to open it. Checks again every minute. */
export default function NotificationBell() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const q = useQuery({ queryKey: ['notifications'], queryFn: notificationsApi.list, refetchInterval: 60 * 1000, refetchOnWindowFocus: true })
  const refresh = () => qc.invalidateQueries({ queryKey: ['notifications'] })
  const read = useMutation({ mutationFn: notificationsApi.read, onSuccess: refresh })
  const readAll = useMutation({ mutationFn: notificationsApi.readAll, onSuccess: refresh })

  const items = q.data?.data ?? []
  const unread = q.data?.unread ?? 0

  const open = (n, close) => {
    if (!n.read) read.mutate(n.id)
    close()
    if (n.url) navigate(n.url)
  }

  return (
    <Popover className="relative">
      <PopoverButton aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-ink hover:bg-soft">
        <DashIcon name="bell" />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute right-1 top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold leading-[18px] text-on-primary">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </PopoverButton>
      <PopoverPanel anchor="bottom end" className="z-50 w-[360px] max-w-[92vw] rounded-2xl border border-line bg-surface shadow-xl [--anchor-gap:6px] focus:outline-none">
        {({ close }) => (
          <>
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-head text-lg font-bold">Notifications</h2>
              {unread > 0 && (
                <button type="button" onClick={() => readAll.mutate()} disabled={readAll.isPending} className="min-h-9 text-sm font-bold text-link underline">Mark all as read</button>
              )}
            </div>
            <div className="max-h-[70vh] overflow-y-auto">
              {q.isPending ? <p role="status" className="p-4 text-muted">Loading...</p>
                : q.isError ? <p role="alert" className="p-4 font-semibold text-link">Could not load notifications.</p>
                : items.length === 0 ? <p className="p-6 text-center text-muted">You have no notifications yet.</p>
                : (
                  <ul>
                    {items.map((n) => (
                      <li key={n.id} className="border-b border-line last:border-0">
                        <button type="button" onClick={() => open(n, close)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-soft">
                          <span className={cx('mt-2 h-2.5 w-2.5 shrink-0 rounded-full', n.read ? 'bg-line' : 'bg-primary')} aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className={cx('block', !n.read && 'font-bold')}>{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</span>
                            {n.body && <span className="block truncate text-sm text-muted">{n.body}</span>}
                            <span className="block text-xs text-muted">{ago(n.created_at)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
