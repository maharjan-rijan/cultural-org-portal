// Culture, News and Gallery management screens. No backend yet: the lists start from the sample rows below
// and Add / Edit / Delete only change what is on the screen. When the API exists, replace `sample` with a query
// and the three handlers in ContentManagerPage with mutations.
const statusOptions = ['draft', 'review', 'published'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))
const opts = (list) => list.map((v) => ({ value: v, label: v }))

export const contentTypes = {
  culture: {
    title: 'Culture', noun: 'culture page', subtitle: 'Language, script, festivals, art and heritage pages.',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Category', type: 'select', options: opts(['Language', 'Script', 'Festival', 'Art and music', 'Heritage', 'Food']), required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'image', label: 'Picture', type: 'image' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions, required: true },
    ],
    columns: ['title', 'category', 'status'],
    sample: [
      { id: 1, title: '[Festival title]', category: 'Festival', summary: '[Short description]', status: 'published' },
      { id: 2, title: '[Language lesson title]', category: 'Language', summary: '[Short description]', status: 'draft' },
      { id: 3, title: '[Heritage site title]', category: 'Heritage', summary: '[Short description]', status: 'review' },
    ],
  },
  news: {
    title: 'News', noun: 'news post', subtitle: 'Notices, reports and announcements.',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Category', type: 'select', options: opts(['Notice', 'Reports', 'Events', 'Language']), required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'body', label: 'Text', type: 'textarea', rows: 6 },
      { name: 'image', label: 'Picture', type: 'image' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions, required: true },
    ],
    columns: ['title', 'category', 'date', 'status'],
    sample: [
      { id: 1, title: 'General convention notice', category: 'Notice', date: '2026-12-01', body: '', status: 'published' },
      { id: 2, title: 'Annual report released', category: 'Reports', date: '2026-11-20', body: '', status: 'review' },
      { id: 3, title: 'Festival preparations', category: 'Events', date: '2026-11-05', body: '', status: 'draft' },
    ],
  },
  gallery: {
    title: 'Gallery', noun: 'album', subtitle: 'Photo albums from programs and festivals.',
    fields: [
      { name: 'title', label: 'Album title', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Cover photo', type: 'image' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions, required: true },
    ],
    columns: ['title', 'date', 'status'],
    sample: [
      { id: 1, title: '[Festival album]', date: '2026-10-12', description: '', status: 'published' },
      { id: 2, title: '[Workshop album]', date: '2026-09-02', description: '', status: 'draft' },
    ],
  },
}
