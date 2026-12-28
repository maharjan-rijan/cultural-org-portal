import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { contentApi } from '@/api/content'
import { useEvents } from '@/features/events/useEvents'

const MAX = 12
const norm = (s) => String(s ?? '').trim().toLowerCase()

/**
 * Items for the "Latest" bar under the header: published notices, upcoming events and the newest news.
 * Each item: { id, kind: 'notice' | 'event' | 'news', title, to, when }.
 * - notice = a published News post in the "Notice" category
 * - event  = an upcoming event (sample list + posts in the "Events" category), soonest first
 * - news   = every other published News post, newest first
 * Notices come first, then events, then news; the three kinds are mixed so no kind fills the whole bar.
 */
export function useLatestBar() {
  const news = useQuery({
    queryKey: ['content', 'news', 'latest-bar'],
    queryFn: () => contentApi.list('news', { per_page: 24 }),
    staleTime: 60 * 1000,
  })
  const { events } = useEvents()

  const items = useMemo(() => {
    const posts = news.data?.data ?? []
    const notices = posts.filter((p) => norm(p.category) === 'notice')
      .map((p) => ({ id: `n-${p.slug}`, kind: 'notice', title: p.title, to: `/news/${p.slug}`, when: p.date_label ?? '' }))
    const latest = posts.filter((p) => !['notice', 'events'].includes(norm(p.category)))
      .map((p) => ({ id: `p-${p.slug}`, kind: 'news', title: p.title, to: `/news/${p.slug}`, when: p.date_label ?? '' }))
    const upcoming = events.filter((e) => !e.past).slice(0, 5)
      .map((e) => ({ id: `e-${e.slug}`, kind: 'event', title: e.title, to: `/events/${e.slug}`, when: e.dateLabel }))

    // interleave notices, events, news
    const out = []
    const lists = [notices, upcoming, latest]
    for (let i = 0; out.length < MAX && lists.some((l) => i < l.length); i += 1) {
      lists.forEach((l) => { if (i < l.length && out.length < MAX) out.push(l[i]) })
    }
    return out
  }, [news.data, events])

  return { items, isPending: news.isPending }
}
