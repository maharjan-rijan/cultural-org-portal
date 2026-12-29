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

const isObj = (v) => v != null && typeof v === 'object' && !Array.isArray(v)
const num = (n) => Number(n).toLocaleString()

/** The "Founded" entry: the one fact the super admin edits. Older saves held three facts; the founded one is kept. */
export const foundedOf = (facts) => {
  const list = Array.isArray(facts) ? facts : []
  return list.find((f) => f?.key === 'founded') ?? list.find((f) => /found/i.test(f?.label ?? '')) ?? list[0] ?? defaults.whoWeAre.facts[0]
}

/** Built-in text, replaced section by section with whatever the super admin saved. */
export function useAbout() {
  const q = useQuery({ queryKey: ['about'], queryFn: contentApi.about, staleTime: 60 * 1000 })
  const stats = useQuery({ queryKey: ['about-stats'], queryFn: contentApi.aboutStats, staleTime: 60 * 1000 })
  const saved = isObj(q.data) ? q.data : {}

  // A saved section must have the same shape as the built-in one; an empty list falls back to the built-in text.
  const pick = (key) => {
    const s = saved[key]
    const d = defaults[key]
    if (s == null || typeof s !== 'object') return d
    if (Array.isArray(d)) return (Array.isArray(s) ? s : Object.values(s)).length ? (Array.isArray(s) ? s : Object.values(s)) : d
    if (Array.isArray(s)) return d
    const out = { ...d, ...s }
    Object.keys(d).forEach((k) => { if (Array.isArray(d[k]) && !(Array.isArray(s[k]) && s[k].length)) out[k] = d[k] })
    return out
  }
  const merged = Object.fromEntries(ABOUT_SECTIONS.map(({ key }) => [key, pick(key)]))
  merged.header = { ...defaults.header, ...(saved.header ?? {}) } // keeps the breadcrumbs

  // Facts: "Founded" is typed in by the super admin; districts and members are counted from the database.
  const founded = foundedOf(saved.whoWeAre?.facts)
  const live = (kind, fallback) => (stats.data?.[kind] != null ? num(stats.data[kind]) : stats.isError ? fallback : '…')
  merged.whoWeAre = {
    ...merged.whoWeAre,
    facts: [
      { key: 'founded', label: 'Founded', value: founded.value },
      { key: 'districts', label: 'Districts reached', value: live('districts', '-') },
      { key: 'members', label: 'Members', value: live('members', '-') },
    ],
  }
  return merged
}

/** The Community photo the super admin chose (a list of zero or one picture). */
export function useAboutImages() {
  const q = useQuery({ queryKey: ['about-images'], queryFn: aboutImagesApi.publicList, staleTime: 15 * 1000 })
  return q.data ?? []
}
