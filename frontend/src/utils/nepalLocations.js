// Province -> District -> Municipality (local level) -> Ward, from src/data/nepal-locations.json
// (built by scripts/build-locations.mjs). Pure functions, no React.
import data from '@/data/nepal-locations.json'

const ORDER = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']
const UNKNOWN_WARDS = 35 // a few local levels have no ward count in the source file

export const OVERSEAS = 'Overseas'

export const provinceList = () => ORDER.filter((p) => data[p])
export const districtsOf = (province) => Object.keys(data[province] ?? {}).sort((a, b) => a.localeCompare(b))
export const municipalitiesOf = (province, district) => data[province]?.[district] ?? []

/** Number of wards of one local level (1-35 when the source has no count). */
export function wardCount(province, district, municipality) {
  const found = municipalitiesOf(province, district).find((m) => m.name === municipality)
  return found?.wards || UNKNOWN_WARDS
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z]/g, '')

/**
 * Finds a district by name (a branch says "Kathmandu", the data may say "Nawalpur (Nawalparasi East)").
 * Pass the province when you know it. Returns { province, district } or null.
 */
export function findDistrict(name, province) {
  const n = norm(name)
  if (!n) return null
  const provinces = province && data[province] ? [province] : provinceList()
  for (const p of provinces) {
    const hit = districtsOf(p).find((d) => norm(d) === n) ?? districtsOf(p).find((d) => norm(d).startsWith(n) || n.startsWith(norm(d)))
    if (hit) return { province: p, district: hit }
  }
  return province ? findDistrict(name) : null
}

const opt = (v) => ({ value: v, label: v })

export const provinceOptions = (withOverseas = false) => [
  { value: '', label: 'Select province' },
  ...provinceList().map(opt),
  ...(withOverseas ? [opt(OVERSEAS)] : []),
]
export const districtOptions = (province) => [{ value: '', label: province ? 'Select district' : 'Select province first' }, ...districtsOf(province).map(opt)]
export const municipalityOptions = (province, district) => [
  { value: '', label: district ? 'Select municipality' : 'Select district first' },
  ...municipalitiesOf(province, district).map((m) => opt(m.name)),
]
export const wardOptions = (province, district, municipality) => [
  { value: '', label: municipality ? 'Select ward' : 'Select municipality first' },
  ...(municipality ? Array.from({ length: wardCount(province, district, municipality) }, (_, i) => opt(String(i + 1))) : []),
]
