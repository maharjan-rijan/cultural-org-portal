// Sample data. Replace with the /documents API (files stored on the server, fields below).
const d = (id, category, title, type, size) => ({ id, category, title, type, size, date: '[DD Month YYYY]', href: '#' })

export const documents = [
  d(1, 'Forms', 'Membership application form', 'PDF', '240 KB'),
  d(2, 'Forms', 'Branch registration form', 'DOCX', '85 KB'),
  d(3, 'Constitution and policy', 'Constitution of the organization', 'PDF', '1.2 MB'),
  d(4, 'Constitution and policy', 'Code of conduct', 'PDF', '320 KB'),
  d(5, 'Reports', 'Annual report [year]', 'PDF', '4.8 MB'),
  d(6, 'Reports', 'Financial audit report [year]', 'PDF', '2.1 MB'),
  d(7, 'Notices', 'General convention notice', 'PDF', '150 KB'),
  d(8, 'Notices', 'Election schedule', 'PDF', '130 KB'),
  d(9, 'Publications', 'Cultural magazine [issue]', 'PDF', '9.6 MB'),
  d(10, 'Publications', 'Language learning workbook', 'PDF', '6.3 MB'),
  d(11, 'Publications', 'Member directory', 'XLSX', '420 KB'),
]

export const categories = ['', ...new Set(documents.map((x) => x.category))].map((c) => ({ value: c, label: c || 'All' }))
