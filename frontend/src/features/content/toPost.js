import { htmlToText } from '@/utils/sanitizeHtml'

/** API item -> the shape PostCard and the news pages use. */
export const toPost = (i) => ({
  id: i.id,
  slug: i.slug,
  category: i.category ?? 'News',
  date: i.date_label ?? '',
  title: i.title,
  excerpt: htmlToText(i.summary) || htmlToText(i.paragraphs?.[0] ?? ''),
  image: i.image,
  body: i.paragraphs ?? [],
  bodyHtml: i.body ?? '',   // rich text (or old plain text)
  images: i.images ?? [],
})
