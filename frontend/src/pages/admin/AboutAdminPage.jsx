import { useState } from 'react'
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminContentApi } from '@/api/content'
import { errorText } from '@/api/admin'
import { ABOUT_SECTIONS, useAbout } from '@/features/about/useAbout'
import AboutImagesManager from '@/features/dashboard/AboutImagesManager'
import DashHeader from '@/components/dashboard/DashHeader'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'

// Fields that are layout, not text: kept as they are and not shown.
const HIDDEN = new Set(['icon', 'step', 'crumbs', 'key'])
const label = (k) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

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
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'icon' ? x : blankLike(x)]))
  return v
}
/** Steps are numbered by position. */
const renumber = (v) => {
  if (Array.isArray(v)) return v.map((x, i) => (x && typeof x === 'object' && 'step' in x ? { ...renumber(x), step: String(i + 1) } : renumber(x)))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, renumber(x)]))
  return v
}

function Node({ name, value, path, onChange }) {
  if (typeof value === 'string') {
    const long = value.length > 70 || ['text', 'subtitle'].includes(name)
    return long
      ? <TextAreaField label={label(name)} rows={3} value={value} onChange={(e) => onChange(path, e.target.value)} />
      : <TextField label={label(name)} value={value} onChange={(e) => onChange(path, e.target.value)} />
  }
  if (Array.isArray(value)) {
    const strings = value.every((x) => typeof x === 'string')
    const add = () => onChange(path, [...value, strings ? '' : blankLike(value[value.length - 1] ?? {})])
    return (
      <fieldset className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <legend className="px-1 font-semibold">{label(name)}</legend>
        {value.map((item, i) => (strings
          ? <TextAreaField key={i} label={`Line ${i + 1}`} rows={2} value={item} onChange={(e) => onChange([...path, i], e.target.value)} />
          : (
            <div key={i} className="flex flex-col gap-3 rounded-lg bg-soft p-3">
              <p className="text-sm font-bold text-muted">Entry {i + 1}</p>
              <Fields value={item} path={[...path, i]} onChange={onChange} />
            </div>
          )))}
        <Button size="md" variant="outline" className="self-start" onClick={add}>Add {strings ? 'line' : 'entry'}</Button>
      </fieldset>
    )
  }
  if (value && typeof value === 'object') {
    return (
      <fieldset className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <legend className="px-1 font-semibold">{label(name)}</legend>
        <Fields value={value} path={path} onChange={onChange} />
      </fieldset>
    )
  }
  return null
}

function Fields({ value, path, onChange }) {
  return Object.entries(value).filter(([k]) => !HIDDEN.has(k)).map(([k, v]) => (
    <Node key={k} name={k} value={v} path={[...path, k]} onChange={onChange} />
  ))
}

function SectionEditor({ section, initial }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState(false)
  const edit = (path, v) => { setSaved(false); setDraft((d) => setIn(d, path, v)) }
  const save = useMutation({
    mutationFn: () => {
      const content = renumber(draft)
      if (!Array.isArray(content)) delete content.crumbs // the breadcrumbs are not editable
      return adminContentApi.saveAbout(section.key, content)
    },
    onSuccess: () => { setSaved(true); qc.invalidateQueries({ queryKey: ['about'] }) },
  })

  return (
    <div className="flex flex-col gap-4 border-t border-line p-5">
      {Array.isArray(draft)
        ? <Node name={section.title} value={draft} path={[]} onChange={edit} />
        : <Fields value={draft} path={[]} onChange={edit} />}
      {save.isError && <p role="alert" className="font-semibold text-link">{errorText(save.error)}</p>}
      {saved && <p role="status" className="font-semibold text-link">Saved. The About us page now shows this text.</p>}
      <div><Button size="md" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Saving...' : 'Save changes'}</Button></div>
    </div>
  )
}

/** Super admin: edit the text of the About us page. Sections can be edited and entries added, never removed. */
export default function AboutAdminPage() {
  const about = useAbout({ live: false }) // the stored text, not the live counts
  return (
    <>
      <DashHeader title="About us" subtitle="Edit the text of the About us page. You can change text and add entries; sections cannot be removed." />
      <div className="flex flex-col gap-3">
        {ABOUT_SECTIONS.map((s) => (
          <Disclosure key={s.key} as="section" className="overflow-hidden rounded-2xl border border-line bg-surface">
            <DisclosureButton className="group flex min-h-14 w-full items-center justify-between px-5 text-left font-head text-lg font-bold">
              {s.title}
              <span aria-hidden="true" className="transition group-data-open:rotate-180">⌄</span>
            </DisclosureButton>
            <DisclosurePanel>
              <SectionEditor section={s} initial={about[s.key]} />
            </DisclosurePanel>
          </Disclosure>
        ))}
        <Disclosure as="section" className="overflow-hidden rounded-2xl border border-line bg-surface">
          <DisclosureButton className="group flex min-h-14 w-full items-center justify-between px-5 text-left font-head text-lg font-bold">
            Pictures
            <span aria-hidden="true" className="transition group-data-open:rotate-180">⌄</span>
          </DisclosureButton>
          <DisclosurePanel><AboutImagesManager /></DisclosurePanel>
        </Disclosure>
      </div>
    </>
  )
}
