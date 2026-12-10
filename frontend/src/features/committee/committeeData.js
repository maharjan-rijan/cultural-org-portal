// Sample data. Replace with the /committees API (level, area, term, members).
export const provinces = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']
export const provinceOptions = [{ value: '', label: 'All provinces' }, ...provinces.map((p) => ({ value: p, label: p }))]

export const levels = [
  { key: 'central', title: 'Central Committee', native: 'केन्द्रीय समिति', blurb: 'The national body that sets policy and coordinates every level of the organization.' },
  { key: 'provincial', title: 'Provincial Committees', native: 'प्रदेश समिति', blurb: 'One committee for each of the seven provinces, linking the center with districts.' },
  { key: 'district', title: 'District Committees', native: 'जिल्ला समिति', blurb: 'District-level committees that run programs and support local units.' },
  { key: 'local', title: 'Local Committees', native: 'स्थानीय समिति', blurb: 'Municipality and rural municipality committees closest to our members.' },
]
export const levelByKey = Object.fromEntries(levels.map((l) => [l.key, l]))

const person = (position) => ({ name: '[Full name]', position, photo: null })

// Central committee, grouped for display
export const central = {
  term: '[2081 – 2085 BS]',
  groups: [
    { title: 'Office bearers', native: 'पदाधिकारी', members: ['Chairperson', 'Vice-chairperson', 'Vice-chairperson', 'General secretary', 'Secretary', 'Treasurer'].map(person) },
    { title: 'Executive members', native: 'कार्यकारिणी सदस्य', members: Array.from({ length: 8 }, () => person('Executive member')) },
    { title: 'Advisors', native: 'सल्लाहकार', members: Array.from({ length: 4 }, () => person('Advisor')) },
  ],
}

const unit = (o) => ({ chair: '[Chairperson]', secretary: '[Secretary]', phone: '[Phone]', email: '[email@example.org]', term: '[2081 – 2085 BS]', ...o })

export const provincial = provinces.map((p, i) => unit({ id: `p${i}`, name: `${p} Provincial Committee`, province: p, area: p }))

export const district = [
  ['Kathmandu', 'Bagmati'], ['Lalitpur', 'Bagmati'], ['Bhaktapur', 'Bagmati'], ['Chitwan', 'Bagmati'],
  ['Kaski', 'Gandaki'], ['Syangja', 'Gandaki'], ['Rupandehi', 'Lumbini'], ['Dang', 'Lumbini'],
  ['Morang', 'Koshi'], ['Sunsari', 'Koshi'], ['Parsa', 'Madhesh'], ['Surkhet', 'Karnali'], ['Kailali', 'Sudurpashchim'],
].map(([name, province], i) => unit({ id: `d${i}`, name: `${name} District Committee`, province, area: `${name}, ${province}` }))

export const typeOptions = [
  { value: '', label: 'All types' },
  { value: 'Metropolitan', label: 'Metropolitan city' },
  { value: 'Sub-metropolitan', label: 'Sub-metropolitan city' },
  { value: 'Municipality', label: 'Municipality' },
  { value: 'Rural municipality', label: 'Rural municipality' },
]

const typeLabel = { Metropolitan: 'Metropolitan City Committee', 'Sub-metropolitan': 'Sub-metropolitan City Committee', Municipality: 'Municipality Committee', 'Rural municipality': 'Rural Municipality Committee' }

export const local = [
  ['Kathmandu', 'Metropolitan', 'Kathmandu', 'Bagmati'], ['Lalitpur', 'Metropolitan', 'Lalitpur', 'Bagmati'],
  ['Pokhara', 'Metropolitan', 'Kaski', 'Gandaki'], ['Biratnagar', 'Metropolitan', 'Morang', 'Koshi'],
  ['Butwal', 'Sub-metropolitan', 'Rupandehi', 'Lumbini'], ['Bhaktapur', 'Municipality', 'Bhaktapur', 'Bagmati'],
  ['Madhyapur Thimi', 'Municipality', 'Bhaktapur', 'Bagmati'], ['Kirtipur', 'Municipality', 'Kathmandu', 'Bagmati'],
  ['[Rural municipality]', 'Rural municipality', 'Kaski', 'Gandaki'], ['[Rural municipality]', 'Rural municipality', 'Dang', 'Lumbini'],
].map(([name, type, dist, province], i) =>
  unit({ id: `l${i}`, name: `${name} ${typeLabel[type]}`.trim(), type, province, area: `${dist}, ${province}` }),
)
