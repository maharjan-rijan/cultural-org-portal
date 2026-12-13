import { useMemo } from 'react'
import SelectField from '@/components/form/SelectField'
import TextField from '@/components/form/TextField'
import {
  OVERSEAS, districtOptions, municipalityOptions, provinceOptions, wardOptions,
} from '@/utils/nepalLocations'

/**
 * One level of the Nepal address: province, district, municipality or ward.
 * Each level lists only what belongs to the level above, and stays disabled until that one is chosen.
 * Overseas: district, municipality and ward become plain text boxes.
 *
 * The parent form must clear the child values when a parent changes: use  clearBelow(level, setValue, names).
 */
export default function GeoSelect({ level, label, value, onChange, province, district, municipality, error, allowOverseas = true, className }) {
  const overseas = province === OVERSEAS && level !== 'province'

  const options = useMemo(() => {
    if (level === 'province') return provinceOptions(allowOverseas)
    if (level === 'district') return districtOptions(province)
    if (level === 'municipality') return municipalityOptions(province, district)
    return wardOptions(province, district, municipality)
  }, [level, province, district, municipality, allowOverseas])

  if (overseas) {
    return <TextField label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} error={error} className={className}
      inputMode={level === 'ward' ? 'numeric' : undefined} />
  }

  const parent = { province: null, district: province, municipality: district, ward: municipality }[level]
  return <SelectField label={label} value={value ?? ''} onChange={onChange} options={options} disabled={level !== 'province' && !parent} error={error} className={className} />
}

const CHILDREN = { province: ['district', 'municipality', 'ward'], district: ['municipality', 'ward'], municipality: ['ward'], ward: [] }

/** After a level changes, empty the levels below it. names = { province, district, municipality, ward } (the form field names). */
export const clearBelow = (level, setValue, names) => {
  CHILDREN[level].forEach((child) => setValue(names[child], '', { shouldValidate: false }))
}
