import { useState } from 'react'
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminContentApi, contentApi } from '@/api/content'
import { errorText } from '@/api/admin'
import { ABOUT_SECTIONS, foundedOf } from '@/features/about/useAbout'
import * as defaults from '@/features/about/aboutData'
import AboutImagesManager from '@/features/dashboard/AboutImagesManager'
import DashHeader from '@/components/dashboard/DashHeader'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'
import { htmlToText } from '@/utils/sanitizeHtml'

// Fields that are layout, not text: kept as they are and not shown.
const HIDDEN = new Set(['icon', 'step', 'crumbs', 'key', 'facts'])
const label = (k) => (typeof k === 'number' ? `Entry ${k + 1}` : k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()))

// Sections that start with ONE entry; more entries are added with the button.
const ENTRY_SECTIONS = new Set(['direction', 'structure', 'history', 'values'])
const BLANKS = {
  direction: () => ({ icon: 'sun', title: '', native: '', text: '', list: [] }),
  'structure.levels': () => ({ step: '1', title: '', text: '' }),
  'structure.wings': () => ({ title: '', text: '' }),
  history: () => ({ year: '', title: '', text: '' }),
  values: () => ({ title: '', text: '' }),
}

const isObj = (v) => v != null && typeof v === 'object' && !Array.isArray(v)
const setIn = (obj, path, value) => {
  if (!path.length) return value
  const [head, ...rest] = path
  const copy = Array.isArray(obj) ? [...obj] : { ...obj }
  copy[head] = setIn(obj[head], rest, value)
  return copy
}
/** A new list entry shaped like the last one: empty text, same icon. */
const blankLike = (v) => {
  if (typeof v === 'string') return ''
  if (Array.isArray(v)) return []
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'icon' ? x : blankLike(x)]))
  return v
}
const blankFor = (sk, path, last) => {
  const key = path.length ? `${sk}.${path[path.length - 1]}` : sk
  return (BLANKS[key] ?? (() => blankLike(last ?? {})))()
}
/** Steps are numbered by position. */
const renumber = (v) => {
  if (Array.isArray(v)) return v.map((x, i) => (isObj(x) && 'step' in x ? { ...renumber(x), step: String(i + 1) } : renumber(x)))
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, renumber(x)]))
  return v
}
/** Drops entries that were left empty. */
const isBlank = (v) => (typeof v === 'string' ? !htmlToText(v).trim() : Array.isArray(v) ? v.every(isBlank) : isObj(v) ? Object.entries(v).every(([k, x]) => HIDDEN.has(k) || isBlank(x)) : !v)
const prune = (v) => {
  if (Array.isArray(v)) return v.map(prune).filter((x) => !isBlank(x))
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, prune(x)]))
  return v
}

function Node({ name, value, path, onChange, sk }) {
  if (typeof value === 'string') {
    const long = value.length > 70 || ['text', 'subtitle', 'paragraphs'].includes(name) || typeof name === 'number'
    return <TextAreaField rich label={label(name)} rows={long ? 3 : 1} value={value} onChange={(e) => onChange(path, e.target.value)} />
  }
  if (Array.isArray(value)) {
    const strings = value.every((x) => typeof x === 'string')
    const add = () => onChange(path, [...value, strings ? '' : blankFor(sk, path, value[value.length - 1])])
    const drop = (i) => onChange(path, value.filter((_, j) => j !== i))
    return (
      <fieldset className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <legend className="px-1 font-semibold">{label(name)}</legend>
        {value.map((item, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-lg bg-soft p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-muted">{strings ? `Line ${i + 1}` : `Entry ${i + 1}`}</p>
              {value.length > 1 && <button type="button" onClick={() => drop(i)} className="min-h-9 text-sm font-semibold text-link">Remove</button>}
            </div>
            {strings
              ? <TextAreaField rich label={`Line ${i + 1}`} rows={2} value={item} onChange={(e) => onChange([...path, i], e.target.value)} />
              : <Fields value={item} path={[...path, i]} onChange={onChange} sk={sk} />}
          </div>
        ))}
        <Button size="md" variant="outline" className="self-start" onClick={add}>Add {strings ? 'line' : 'entry'}</Button>
      </fieldset>
    )
  }
  if (isObj(value)) {
    return (
      <fieldset className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <legend className="px-1 font-semibold">{label(name)}</legend>
        <Fields value={value} path={path} onChange={onChange} sk={sk} />
      </fieldset>
    )
  }
  return null
}

function Fields({ value, path, onChange, sk }) {
  return Object.entries(value).filter(([k]) => !HIDDEN.has(k)).map(([k, v]) => (
    <Node key={k} name={k} value={v} path={[...path, k]} onChange={onChange} sk={sk} />
  ))
}

/** What the editor shows first: the saved text; for list sections that were never saved, one empty entry. */
function initialFor(key, saved) {
  const s = saved?.[key]
  const d = defaults[key]
  if (key === 'whoWeAre') {
    const base = isObj(s) ? { ...d, ...s } : { ...d }
    const f = foundedOf(isObj(s) ? s.facts : undefined)
    return { ...base, facts: [{ key: 'founded', label: 'Founded', value: f?.value ?? '' }] }
  }
  if (key === 'header') return { ...d, ...(isObj(s) ? s : {}) }
  if (ENTRY_SECTIONS.has(key)) {
    if (key === 'structure') {
      const o = isObj(s) ? s : {}
      return {
        levels: o.levels?.length ? o.levels : [blankFor(key, ['levels'])],
        wings: o.wings?.length ? o.wings : [blankFor(key, ['wings'])],
      }
    }
    const list = Array.isArray(s) ? s : isObj(s) ? Object.values(s) : []
    return list.length ? list : [blankFor(key, [])]
  }
  return isObj(s) ? { ...d, ...s } : d
}

function SectionEditor({ section, initial }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState(false)
  const edit = (path, v) => { setSaved(false); setDraft((d) => setIn(d, path, v)) }
  const save = useMutation({
    mutationFn: () => {
      const content = renumber(prune(draft))
      if (isObj(content)) delete content.crumbs // the breadcrumbs are not editable
      return adminContentApi.saveAbout(section.key, content)
    },
    onSuccess: () => { setSaved(true); qc.invalidateQueries({ queryKey: ['about'] }) },
  })

  return (
    <div className="flex flex-col gap-4 border-t border-line p-5">
      {section.key === 'whoWeAre' && (
        <p className="rounded-xl bg-soft p-3 text-sm text-muted">
          "Districts reached" and "Members" are counted from the database and shown automatically. Only the founding year is typed in here.
        </p>
      )}
      {Array.isArray(draft)
        ? <Node name={section.title} value={draft} path={[]} onChange={edit} sk={section.key} />
        : <Fields value={draft} path={[]} onChange={edit} sk={section.key} />}
      {section.key === 'whoWeAre' && (
        <div className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-2">
          <TextField label="Label" value="Founded" readOnly />
          <TextField label="Value (year)" value={draft.facts?.[0]?.value ?? ''} onChange={(e) => edit(['facts', 0, 'value'], e.target.value)} />
        </div>
      )}
      {save.isError && <p role="alert" className="font-semibold text-link">{errorText(save.error)}</p>}
      {saved && <p role="status" className="font-semibold text-link">Saved. The About us page now shows this text.</p>}
      <div><Button size="md" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Saving...' : 'Save changes'}</Button></div>
    </div>
  )
}

/** Super admin: edit the text of the About us page. Every text field is a rich text editor. */
export default function AboutAdminPage() {
  const q = useQuery({ queryKey: ['about'], queryFn: contentApi.about })
  return (
    <>
      <DashHeader title="About us" subtitle="Edit the text of the About us page. Use the toolbar for bold, italic and lists; add entries where you need more." />
      {q.isPending ? <p role="status" className="text-muted">Loading...</p> : (
        <div className="flex flex-col gap-3">
          {ABOUT_SECTIONS.map((s) => (
            <Disclosure key={s.key} as="section" className="overflow-hidden rounded-2xl border border-line bg-surface">
              <DisclosureButton className="group flex min-h-14 w-full items-center justify-between px-5 text-left font-head text-lg font-bold">
                {s.title}
                <span aria-hidden="true" className="transition group-data-open:rotate-180">⌄</span>
              </DisclosureButton>
              <DisclosurePanel>
                <SectionEditor section={s} initial={initialFor(s.key, q.data)} />
              </DisclosurePanel>
            </Disclosure>
          ))}
          <Disclosure as="section" className="overflow-hidden rounded-2xl border border-line bg-surface">
            <DisclosureButton className="group flex min-h-14 w-full items-center justify-between px-5 text-left font-head text-lg font-bold">
              Community photo
              <span aria-hidden="true" className="transition group-data-open:rotate-180">⌄</span>
            </DisclosureButton>
            <DisclosurePanel><AboutImagesManager /></DisclosurePanel>
          </Disclosure>
        </div>
      )}
    </>
  )
}
