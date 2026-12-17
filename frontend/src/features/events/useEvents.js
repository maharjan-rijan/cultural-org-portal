import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { htmlToText } from '@/utils/sanitizeHtml'
import { contentApi } from '@/api/content'
import { decorate, events as sampleEvents } from '@/features/events/eventsData'

/** A published news post in the "Events" category, shaped like an event. */
const fromNews = (i) => ({
  slug: `news-${i.slug}`,
  title: i.title,
  category: 'Events',
  start: i.date,
  time: '',
  venue: '',
  organizer: i.branch ?? 'Central Committee',
  summary: htmlToText(i.summary) || htmlToText(i.paragraphs?.[0] ?? ''),
  paragraphs: i.paragraphs?.length ? i.paragraphs : [i.summary].filter(Boolean),
  bodyHtml: i.body ?? '',
  image: i.image,
  images: i.images ?? [],
  fromNews: true,
})

/**
 * All events: the sample list plus every published News post whose category is "Events".
 * Publishing such a post in the dashboard shows it here at once (no second entry needed).
 */
export function useEvents() {
  const news = useQuery({
    queryKey: ['content', 'news', 'events-category'],
    queryFn: () => contentApi.list('news', { category: 'Events', per_page: 48 }),
    staleTime: 60 * 1000,
  })

  const all = useMemo(() => {
    const posted = (news.data?.data ?? []).filter((i) => i.date).map(fromNews)
    return [...sampleEvents, ...posted]
      .map((e) => {
        const d = decorate(e)
        return d.meta ? d : { ...d, meta: [d.dateLabel, e.summary].filter(Boolean).join(' · ').slice(0, 120) }
      })
      .sort((a, b) => a.start.localeCompare(b.start))
  }, [news.data])

  const categories = useMemo(() => ['All', ...new Set(all.map((e) => e.category))], [all])
  return { events: all, categories, isPending: news.isPending }
}
