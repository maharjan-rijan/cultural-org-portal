import { useQuery } from '@tanstack/react-query'
import { aboutImagesApi, contentApi } from '@/api/content'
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
export function useAbout({ live = true } = {}) {
  const q = useQuery({ queryKey: ['about'], queryFn: contentApi.about, staleTime: 60 * 1000 })
  const stats = useQuery({ queryKey: ['about-stats'], queryFn: contentApi.aboutStats, staleTime: 60 * 1000, enabled: live })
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
  // "Districts reached" and "Members" are counted from the database; the founding year and the rest stay as edited.
  if (live && merged.whoWeAre?.facts) {
    const kindOf = (f) => f.key ?? (/district/i.test(f.label) ? 'districts' : /^members?$/i.test(String(f.label).trim()) ? 'members' : null)
    merged.whoWeAre = {
      ...merged.whoWeAre,
      facts: merged.whoWeAre.facts.map((f) => {
        const kind = kindOf(f)
        if (!kind) return f
        if (stats.data?.[kind] != null) return { ...f, value: Number(stats.data[kind]).toLocaleString() }
        return stats.isError ? f : { ...f, value: '…' } // still loading
      }),
    }
  }
  return merged
}

/** The pictures the super admin added to the About page. */
export function useAboutImages() {
  const q = useQuery({ queryKey: ['about-images'], queryFn: aboutImagesApi.publicList, staleTime: 15 * 1000 })
  return q.data ?? []
}
