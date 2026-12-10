// Sample data. Replace with /albums, /videos and /documents?type=book API calls.
export const albums = [
  { id: 1, title: 'Annual cultural festival', date: '[Year]', count: 12, cover: null },
  { id: 2, title: 'General convention', date: '[Year]', count: 18, cover: null },
  { id: 3, title: 'Language classes', date: '[Year]', count: 8, cover: null },
  { id: 4, title: 'Youth workshop', date: '[Year]', count: 10, cover: null },
  { id: 5, title: 'Branch visits', date: '[Year]', count: 14, cover: null },
  { id: 6, title: 'Heritage walk', date: '[Year]', count: 9, cover: null },
]

/** Placeholder photos for an album (real data: GET /albums/:id/photos). */
export const photosFor = (album) =>
  Array.from({ length: album.count }, (_, i) => ({ id: `${album.id}-${i}`, src: null, alt: `${album.title}, photo ${i + 1}` }))

// videoId = YouTube id (e.g. 'abc123XYZ_-'); null shows a placeholder
export const videos = [
  { id: 1, title: 'Annual festival highlights', videoId: null },
  { id: 2, title: 'Chairperson message', videoId: null },
  { id: 3, title: 'Language learning introduction', videoId: null },
]

export const books = [
  { id: 1, title: '[Book title]', author: '[Author]', year: '[Year]', cover: null, href: '#' },
  { id: 2, title: '[Book title]', author: '[Author]', year: '[Year]', cover: null, href: '#' },
  { id: 3, title: '[Book title]', author: '[Author]', year: '[Year]', cover: null, href: '#' },
  { id: 4, title: '[Book title]', author: '[Author]', year: '[Year]', cover: null, href: '#' },
]
