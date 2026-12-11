// Sample data still used by the News and Users pages until their APIs exist.
// (Applications, members, positions and the overview now come from the Laravel API.)
export const posts = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1, title: ['General convention notice', 'Language classes open', 'Annual report released', 'Festival preparations', 'Youth workshop report'][i % 5],
  category: ['Notice', 'Language', 'Reports', 'Events', 'Events'][i % 5], author: '[Editor name]', date: '[DD Month YYYY]',
  status: ['published', 'review', 'draft', 'published', 'review'][i % 5],
}))

export const users = [
  { id: 1, name: '[Name]', email: 'admin@example.org', role: 'admin' },
  { id: 2, name: '[Name]', email: 'editor@example.org', role: 'content-editor' },
  { id: 3, name: '[Name]', email: 'reviewer@example.org', role: 'reviewer' },
  { id: 4, name: '[Name]', email: 'membership@example.org', role: 'membership-officer' },
  { id: 5, name: '[Name]', email: 'branch@example.org', role: 'chapter-admin' },
]
