// Culture, News and Gallery management screens. Each type is a list of fields for the Add / Edit dialog and
// the columns of the table. They are saved through /admin/content/{type} (see src/api/content.js).
const statusOptions = ['draft', 'review', 'published'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))
const opts = (list) => list.map((v) => ({ value: v, label: v }))

export const contentTypes = {
  culture: {
    title: 'Culture', noun: 'culture page', subtitle: 'Language, script, festivals, art and heritage pages.',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Category', type: 'select', options: opts(['Language', 'Script', 'Festival', 'Art and music', 'Heritage', 'Food']), required: true },
      { name: 'summary', label: 'Summary', type: 'textarea', rich: true },
      { name: 'image', label: 'Main picture', type: 'image' },
      { name: 'images', label: 'More pictures (choose several)', type: 'images' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions, required: true },
    ],
    columns: ['title', 'category', 'status'],
  },
  news: {
    title: 'News', noun: 'news post', subtitle: 'Notices, reports and announcements.',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Category', type: 'select', options: opts(['Notice', 'Reports', 'Events', 'Language']), required: true },
      { name: 'date', label: 'Date', type: 'date', required: true, minToday: true },
      { name: 'summary', label: 'Short summary', type: 'textarea', rows: 2 },
      { name: 'body', label: 'Text', type: 'textarea', rows: 8, rich: true },
      { name: 'image', label: 'Main picture', type: 'image' },
      { name: 'images', label: 'More pictures (choose several)', type: 'images' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions, required: true },
    ],
    columns: ['title', 'category', 'date', 'status'],
  },
  gallery: {
    title: 'Gallery', noun: 'album', subtitle: 'Photo albums from programs and festivals.',
    fields: [
      { name: 'title', label: 'Album title', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'summary', label: 'Description', type: 'textarea', rich: true },
      { name: 'image', label: 'Cover photo', type: 'image' },
      { name: 'images', label: 'Album photos (choose several)', type: 'images' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions, required: true },
    ],
    columns: ['title', 'date', 'status'],
  },
}

/** Which RBAC module each content type belongs to (culture pages are the Pages module). */
export const CONTENT_MODULE = { culture: 'pages', news: 'news', gallery: 'gallery' }
