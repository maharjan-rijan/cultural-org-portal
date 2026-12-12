// Static labels only. The committees and their people come from the API (src/api/committee.js).
export const provinces = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']
export const provinceOptions = [{ value: '', label: 'All provinces' }, ...provinces.map((p) => ({ value: p, label: p }))]

export const levels = [
  { key: 'central', title: 'Central Committee', native: 'केन्द्रीय समिति', blurb: 'The national body that sets policy and coordinates every level of the organization.' },
  { key: 'provincial', title: 'Provincial Committees', native: 'प्रदेश समिति', blurb: 'One committee for each of the seven provinces, linking the center with districts.' },
  { key: 'district', title: 'District Committees', native: 'जिल्ला समिति', blurb: 'District-level committees that run programs and support local units.' },
  { key: 'local', title: 'Local Committees', native: 'स्थानीय समिति', blurb: 'Municipality and rural municipality committees closest to our members.' },
]
export const levelByKey = Object.fromEntries(levels.map((l) => [l.key, l]))

export const typeOptions = [
  { value: '', label: 'All types' },
  { value: 'Metropolitan', label: 'Metropolitan city' },
  { value: 'Sub-metropolitan', label: 'Sub-metropolitan city' },
  { value: 'Municipality', label: 'Municipality' },
  { value: 'Rural municipality', label: 'Rural municipality' },
]
