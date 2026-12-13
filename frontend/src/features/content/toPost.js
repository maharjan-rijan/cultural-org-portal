/** API item -> the shape PostCard and the news pages use. */
export const toPost = (i) => ({
  id: i.id,
  slug: i.slug,
  category: i.category ?? 'News',
  date: i.date_label ?? '',
  title: i.title,
  excerpt: i.summary || (i.paragraphs?.[0] ?? ''),
  image: i.image,
  body: i.paragraphs ?? [],
})
