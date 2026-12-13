import { useQuery } from '@tanstack/react-query'
import { contentApi } from '@/api/content'
import * as defaults from '@/features/about/aboutData'

/** The sections the super admin can edit (key = the export name in aboutData.js). */
export const ABOUT_SECTIONS = [
  { key: 'header', title: 'Page heading' },
  { key: 'whoWeAre', title: 'Who we are' },
  { key: 'direction', title: 'Vision, mission and objectives' },
  { key: 'structure', title: 'Our structure' },
  { key: 'history', title: 'History' },
  { key: 'values', title: 'Values' },
  { key: 'cta', title: 'Closing message' },
]

/** Built-in text, replaced section by section with whatever the super admin saved. */
export function useAbout() {
  const q = useQuery({ queryKey: ['about'], queryFn: contentApi.about, staleTime: 60 * 1000 })
  const saved = q.data ?? {}
  // A saved section must have the same shape as the built-in one (list or object); anything else is ignored.
  const pick = (key) => {
    const s = Array.isArray(saved) ? undefined : saved[key]
    const d = defaults[key]
    if (s == null || typeof s !== 'object') return d
    if (Array.isArray(d)) return Array.isArray(s) ? s : Object.values(s)
    return Array.isArray(s) ? d : s
  }
  const merged = Object.fromEntries(ABOUT_SECTIONS.map(({ key }) => [key, pick(key)]))
  merged.header = { ...defaults.header, ...(Array.isArray(saved) ? {} : (saved.header ?? {})) } // keeps the breadcrumbs
  return merged
}
